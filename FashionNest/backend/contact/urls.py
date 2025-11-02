from django.urls import path
from . import views

urlpatterns = [
    path('contact/submit/', views.submit_contact_form, name='submit-contact-form'),
]
