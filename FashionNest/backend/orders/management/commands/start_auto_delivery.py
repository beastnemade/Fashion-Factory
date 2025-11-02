from django.core.management.base import BaseCommand
from django.core.management import call_command
import subprocess
import os
import sys
import time
import threading
from django.conf import settings

class Command(BaseCommand):
    help = 'Start the auto-delivery system with Redis, Celery Worker, and Celery Beat'

    def add_arguments(self, parser):
        parser.add_argument(
            '--background',
            action='store_true',
            help='Run services in background (detached)',
        )
        parser.add_argument(
            '--check-only',
            action='store_true',
            help='Only check if services are running, don\'t start them',
        )

    def handle(self, *args, **options):
        self.stdout.write(
            self.style.SUCCESS(' Starting FashionNest Auto-Delivery System')
        )
        self.stdout.write('=' * 50)

        if options['check_only']:
            self.check_services()
            return

        # Start Redis
        self.start_redis()

        # Start Celery services
        if options['background']:
            self.start_celery_background()
        else:
            self.start_celery_foreground()

        self.stdout.write(
            self.style.SUCCESS('\n🎉 Auto-delivery system is ready!')
        )

    def check_redis(self):
        """Check if Redis is running"""
        try:
            result = subprocess.run(['redis-cli', 'ping'], 
                                  capture_output=True, text=True, timeout=5)
            return result.stdout.strip() == 'PONG'
        except (subprocess.TimeoutExpired, FileNotFoundError):
            return False

    def start_redis(self):
        """Start Redis if not running"""
        self.stdout.write(' Checking Redis...')
        
        if self.check_redis():
            self.stdout.write(
                self.style.SUCCESS(' Redis is already running')
            )
            return

        self.stdout.write(' Starting Redis...')
        try:
            # Start Redis in background
            subprocess.Popen(['redis-server', '--daemonize', 'yes'], 
                           stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
            
            # Wait for Redis to start
            for i in range(10):
                time.sleep(1)
                if self.check_redis():
                    self.stdout.write(
                        self.style.SUCCESS(' Redis started successfully')
                    )
                    return
            
            self.stdout.write(
                self.style.ERROR(' Failed to start Redis')
            )
        except FileNotFoundError:
            self.stdout.write(
                self.style.ERROR(' Redis not found. Please install Redis first.')
            )

    def check_celery_processes(self):
        """Check if Celery processes are running"""
        try:
            result = subprocess.run(['ps', 'aux'], capture_output=True, text=True)
            lines = result.stdout.split('\n')
            celery_worker = any('celery' in line and 'worker' in line and 'grep' not in line for line in lines)
            celery_beat = any('celery' in line and 'beat' in line and 'grep' not in line for line in lines)
            return celery_worker, celery_beat
        except Exception:
            return False, False

    def start_celery_background(self):
        """Start Celery services in background"""
        self.stdout.write(' Checking Celery processes...')
        
        worker_running, beat_running = self.check_celery_processes()
        
        if not worker_running:
            self.stdout.write(' Starting Celery Worker...')
            try:
                subprocess.Popen([
                    'celery', '-A', 'fashionnest', 'worker', '-l', 'info', '--detach'
                ], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
                self.stdout.write(
                    self.style.SUCCESS(' Celery Worker started')
                )
            except Exception as e:
                self.stdout.write(
                    self.style.ERROR(f' Failed to start Celery Worker: {e}')
                )
        else:
            self.stdout.write(
                self.style.SUCCESS(' Celery Worker is already running')
            )

        if not beat_running:
            self.stdout.write(' Starting Celery Beat...')
            try:
                subprocess.Popen([
                    'celery', '-A', 'fashionnest', 'beat', '-l', 'info', '--detach'
                ], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
                self.stdout.write(
                    self.style.SUCCESS(' Celery Beat started')
                )
            except Exception as e:
                self.stdout.write(
                    self.style.ERROR(f' Failed to start Celery Beat: {e}')
                )
        else:
            self.stdout.write(
                self.style.SUCCESS(' Celery Beat is already running')
            )

    def start_celery_foreground(self):
        """Start Celery services in foreground (for development)"""
        self.stdout.write(' Starting Celery services in foreground...')
        self.stdout.write(' This will start Celery Worker and Beat in separate threads')
        
        def start_worker():
            try:
                subprocess.run([
                    'celery', '-A', 'fashionnest', 'worker', '-l', 'info'
                ])
            except KeyboardInterrupt:
                pass

        def start_beat():
            try:
                subprocess.run([
                    'celery', '-A', 'fashionnest', 'beat', '-l', 'info'
                ])
            except KeyboardInterrupt:
                pass

        # Start Celery Worker in a separate thread
        worker_thread = threading.Thread(target=start_worker, daemon=True)
        worker_thread.start()
        
        # Start Celery Beat in a separate thread
        beat_thread = threading.Thread(target=start_beat, daemon=True)
        beat_thread.start()
        
        self.stdout.write(
            self.style.SUCCESS(' Celery services started in background threads')
        )

    def check_services(self):
        """Check if all services are running"""
        self.stdout.write(' Checking Auto-Delivery System Status')
        self.stdout.write('=' * 40)
        
        # Check Redis
        redis_ok = self.check_redis()
        self.stdout.write(f"{'✅' if redis_ok else '❌'} Redis: {'Running' if redis_ok else 'Not running'}")
        
        # Check Celery processes
        worker_ok, beat_ok = self.check_celery_processes()
        self.stdout.write(f"{'✅' if worker_ok else '❌'} Celery Worker: {'Running' if worker_ok else 'Not running'}")
        self.stdout.write(f"{'✅' if beat_ok else '❌'} Celery Beat: {'Running' if beat_ok else 'Not running'}")
        
        if redis_ok and worker_ok and beat_ok:
            self.stdout.write(
                self.style.SUCCESS('\n All services are running! Auto-delivery system is active.')
            )
        else:
            self.stdout.write(
                self.style.ERROR('\n Some services are not running. Run this command without --check-only to start them.')
            )
