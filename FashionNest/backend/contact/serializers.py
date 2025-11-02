from rest_framework import serializers
from .models import ContactMessage

class ContactMessageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ContactMessage
        fields = ['name', 'email', 'subject', 'message']
        extra_kwargs = {
            'name': {'required': True},
            'email': {'required': True},
            'subject': {'required': True},
            'message': {'required': True},
        }




























