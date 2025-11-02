from django.apps import AppConfig
import threading
import subprocess
import time
import os

class OrdersConfig(AppConfig):
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'orders'

    def ready(self):
        """Start auto-delivery system when Django is ready"""
        # Only run in the main process, not in subprocesses
        if os.environ.get('RUN_MAIN') != 'true':
            return
        
        # Start auto-delivery system in a separate thread
        def start_auto_delivery():
            try:
                # Wait a bit for Django to fully initialize
                time.sleep(2)
                
                # Check if we're in development mode
                from django.conf import settings
                if settings.DEBUG:
                    print(" Auto-delivery system: Starting in development mode...")
                    
                    # Start Redis if not running
                    try:
                        result = subprocess.run(['redis-cli', 'ping'], 
                                              capture_output=True, text=True, timeout=5)
                        if result.stdout.strip() != 'PONG':
                            print(" Starting Redis...")
                            subprocess.Popen(['redis-server', '--daemonize', 'yes'], 
                                           stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
                            time.sleep(3)
                    except Exception as e:
                        print(f" Could not start Redis: {e}")
                    
                    # Check if Celery processes are running
                    try:
                        result = subprocess.run(['ps', 'aux'], capture_output=True, text=True)
                        lines = result.stdout.split('\n')
                        celery_worker_running = any('celery' in line and 'worker' in line and 'grep' not in line for line in lines)
                        celery_beat_running = any('celery' in line and 'beat' in line and 'grep' not in line for line in lines)
                        
                        if not celery_worker_running:
                            print(" Starting Celery Worker...")
                            subprocess.Popen([
                                'celery', '-A', 'fashionnest', 'worker', '-l', 'info', '--detach'
                            ], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
                        
                        if not celery_beat_running:
                            print(" Starting Celery Beat...")
                            subprocess.Popen([
                                'celery', '-A', 'fashionnest', 'beat', '-l', 'info', '--detach'
                            ], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
                        
                        if not celery_worker_running or not celery_beat_running:
                            print(" Auto-delivery system started successfully!")
                        else:
                            print(" Auto-delivery system is already running!")
                            
                    except Exception as e:
                        print(f" Could not start Celery processes: {e}")
                        
            except Exception as e:
                print(f" Auto-delivery system startup error: {e}")
        
        # Start the auto-delivery system in a daemon thread
        auto_delivery_thread = threading.Thread(target=start_auto_delivery, daemon=True)
        auto_delivery_thread.start()

























