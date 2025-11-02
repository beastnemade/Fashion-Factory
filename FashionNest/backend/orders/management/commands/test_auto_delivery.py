from django.core.management.base import BaseCommand
from django.utils import timezone
from orders.models import Order
from orders.tasks import auto_update_order_status, auto_deliver_single_order
from datetime import timedelta

class Command(BaseCommand):
    help = 'Test the auto-delivery functionality'

    def add_arguments(self, parser):
        parser.add_argument(
            '--order-id',
            type=int,
            help='Specific order ID to test auto-delivery',
        )
        parser.add_argument(
            '--run-batch',
            action='store_true',
            help='Run the batch auto-delivery task',
        )
        parser.add_argument(
            '--list-eligible',
            action='store_true',
            help='List orders eligible for auto-delivery',
        )

    def handle(self, *args, **options):
        if options['list_eligible']:
            self.list_eligible_orders()
        elif options['order_id']:
            self.test_single_order(options['order_id'])
        elif options['run_batch']:
            self.run_batch_task()
        else:
            self.stdout.write(
                self.style.ERROR('Please specify --order-id, --run-batch, or --list-eligible')
            )

    def list_eligible_orders(self):
        """List orders that are eligible for auto-delivery"""
        five_minutes_ago = timezone.now() - timedelta(minutes=5)
        
        eligible_orders = Order.objects.filter(
            created_at__lte=five_minutes_ago,
            payment_status='completed',
            status__in=['pending', 'processing', 'shipped']
        ).exclude(
            status__in=['delivered', 'cancelled', 'refunded']
        )
        
        self.stdout.write(
            self.style.SUCCESS(f'Found {eligible_orders.count()} orders eligible for auto-delivery:')
        )
        
        for order in eligible_orders:
            self.stdout.write(
                f'  - Order {order.order_number}: {order.status} (created: {order.created_at})'
            )

    def test_single_order(self, order_id):
        """Test auto-delivery for a specific order"""
        try:
            order = Order.objects.get(id=order_id)
            self.stdout.write(
                self.style.SUCCESS(f'Testing auto-delivery for Order {order.order_number}')
            )
            self.stdout.write(f'  Current status: {order.status}')
            self.stdout.write(f'  Payment status: {order.payment_status}')
            self.stdout.write(f'  Created: {order.created_at}')
            
            # Run the auto-delivery task
            result = auto_deliver_single_order(order_id)
            self.stdout.write(f'  Result: {result}')
            
            # Refresh order from database
            order.refresh_from_db()
            self.stdout.write(f'  New status: {order.status}')
            
        except Order.DoesNotExist:
            self.stdout.write(
                self.style.ERROR(f'Order {order_id} not found')
            )

    def run_batch_task(self):
        """Run the batch auto-delivery task"""
        self.stdout.write(
            self.style.SUCCESS('Running batch auto-delivery task...')
        )
        
        result = auto_update_order_status()
        self.stdout.write(f'Result: {result}')

