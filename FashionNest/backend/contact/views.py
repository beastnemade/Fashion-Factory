from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from django.core.mail import send_mail
from django.conf import settings
from django.template.loader import render_to_string
from .models import ContactMessage
from .serializers import ContactMessageSerializer

@api_view(['POST'])
@permission_classes([AllowAny])
def submit_contact_form(request):
    """Submit contact form and send email notification"""
    print(f"Received contact form data: {request.data}")
    
    serializer = ContactMessageSerializer(data=request.data)
    
    if serializer.is_valid():
        print("Serializer is valid, saving contact message...")
        # Save the contact message
        contact_message = serializer.save()
        print(f"Contact message saved with ID: {contact_message.id}")
        
        try:
            # Prepare email content
            subject = f"New Contact Form Submission: {contact_message.get_subject_display()}"
            
            # Email to company
            company_email_content = f"""
New contact form submission received:

Name: {contact_message.name}
Email: {contact_message.email}
Subject: {contact_message.get_subject_display()}
Message: {contact_message.message}

Submitted on: {contact_message.created_at.strftime('%Y-%m-%d %H:%M:%S')}

---
This message was sent from the Fashion Factory contact form.
            """
            
            print(f"Attempting to send email to company: fashionnest995@gmail.com")
            # Send email to company
            company_email_result = send_mail(
                subject=subject,
                message=company_email_content,
                from_email=settings.DEFAULT_FROM_EMAIL,
                recipient_list=['fashionnest995@gmail.com'],
                fail_silently=True,  # Changed to True to prevent email errors from breaking the form
            )
            print(f"Company email sent successfully: {company_email_result}")
            
            # Send confirmation email to user
            user_subject = "Thank you for contacting Fashion Factory"
            user_email_content = f"""
Dear {contact_message.name},

Thank you for contacting Fashion Factory! We have received your message and will get back to you as soon as possible.

Your message details:
Subject: {contact_message.get_subject_display()}
Message: {contact_message.message}

We typically respond within 24 hours during business days.

Best regards,
The FashionNest Team

---
FashionNest
G-44 Royal Arcade, Sarthana Jakatnaka, Surat, Gujarat 395006, India
Phone: +91 8799544995
Email: fashionnest995@gmail.com
            """
            
            print(f"Attempting to send confirmation email to user: {contact_message.email}")
            user_email_result = send_mail(
                subject=user_subject,
                message=user_email_content,
                from_email=settings.DEFAULT_FROM_EMAIL,
                recipient_list=[contact_message.email],
                fail_silently=True,  # Changed to True to prevent email errors from breaking the form
            )
            print(f"User confirmation email sent successfully: {user_email_result}")
            
            return Response({
                'message': 'Thank you for your message! We will get back to you soon.',
                'success': True
            }, status=status.HTTP_201_CREATED)
            
        except Exception as e:
            print(f"Error occurred: {str(e)}")
            # Even if email fails, return success since the message was saved
            return Response({
                'message': 'Your message was saved successfully. We will review it and get back to you.',
                'success': True
            }, status=status.HTTP_201_CREATED)
    else:
        print(f"Serializer errors: {serializer.errors}")
        return Response({
            'message': 'Please check your form data and try again.',
            'errors': serializer.errors,
            'success': False
        }, status=status.HTTP_400_BAD_REQUEST)
