import React, { useState } from 'react';
import { toast } from 'react-toastify';
import contactService from '../services/contactService';

const Contact = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const response = await contactService.submitContactForm(formData);
      
      if (response.success) {
        toast.success(response.message);
        setFormData({
          name: '',
          email: '',
          subject: '',
          message: ''
        });
      } else {
        toast.error(response.message || 'Something went wrong. Please try again.');
      }
    } catch (error) {
      console.error('Contact form error:', error);
      toast.error('Failed to send message. Please try again later.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="container">
      {/* Page Header */}
      <div className="page-header" style={{
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        marginBottom: '3rem'
      }}>
        <h1>Contact Us</h1>
        <p>We'd love to hear from you. Send us a message and we'll respond as soon as possible.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '3rem', marginBottom: '3rem' }}>
        {/* Contact Information */}
        <div className="card">
          <h2 style={{ marginBottom: '2rem', color: '#333' }}>Get in Touch</h2>
          
          <div style={{ marginBottom: '2rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '1rem' }}>
              <div style={{ 
                width: '50px', 
                height: '50px', 
                backgroundColor: '#007bff', 
                borderRadius: '50%', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center',
                marginRight: '1rem'
              }}>
                📧
              </div>
                             <div>
                 <h4 style={{ margin: '0 0 0.5rem 0', color: '#333' }}>Email</h4>
                 <p style={{ margin: 0, color: '#666' }}>fashionnest995@gmail.com</p>
               </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '1rem' }}>
              <div style={{ 
                width: '50px', 
                height: '50px', 
                backgroundColor: '#28a745', 
                borderRadius: '50%', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center',
                marginRight: '1rem'
              }}>
                📞
              </div>
                             <div>
                 <h4 style={{ margin: '0 0 0.5rem 0', color: '#333' }}>Phone</h4>
                 <p style={{ margin: 0, color: '#666' }}>+91 8799544995</p>
               </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '1rem' }}>
              <div style={{ 
                width: '50px', 
                height: '50px', 
                backgroundColor: '#ffc107', 
                borderRadius: '50%', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center',
                marginRight: '1rem'
              }}>
                📍
              </div>
                             <div>
                 <h4 style={{ margin: '0 0 0.5rem 0', color: '#333' }}>Address</h4>
                 <p style={{ margin: 0, color: '#666' }}>
                   G-44 Royal Arcade<br />
                   Sarthana Jakatnaka, Surat<br />
                   Gujarat 395006, India
                 </p>
               </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center' }}>
              <div style={{ 
                width: '50px', 
                height: '50px', 
                backgroundColor: '#dc3545', 
                borderRadius: '50%', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center',
                marginRight: '1rem'
              }}>
                🕒
              </div>
              <div>
                <h4 style={{ margin: '0 0 0.5rem 0', color: '#333' }}>Business Hours</h4>
                <p style={{ margin: 0, color: '#666' }}>
                  Monday - Friday: 9:00 AM - 8:00 PM<br />
                  Saturday: 10:00 AM - 6:00 PM<br />
                  Sunday: 11:00 AM - 5:00 PM
                </p>
              </div>
            </div>
          </div>


        </div>

        {/* Contact Form */}
        <div className="card">
          <h2 style={{ marginBottom: '2rem', color: '#333' }}>Send us a Message</h2>
          
          <form onSubmit={handleSubmit}>
            <div className="form-group" style={{ marginBottom: '1.5rem' }}>
              <label className="form-label">Full Name *</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                className="form-control"
                placeholder="Enter your full name"
                required
              />
            </div>

            <div className="form-group" style={{ marginBottom: '1.5rem' }}>
              <label className="form-label">Email Address *</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                className="form-control"
                placeholder="Enter your email address"
                required
              />
            </div>

            <div className="form-group" style={{ marginBottom: '1.5rem' }}>
              <label className="form-label">Subject *</label>
              <select
                name="subject"
                value={formData.subject}
                onChange={handleInputChange}
                className="form-control"
                required
              >
                <option value="">Select a subject</option>
                <option value="general">General Inquiry</option>
                <option value="order">Order Support</option>
                <option value="product">Product Information</option>
                <option value="shipping">Shipping & Delivery</option>
                <option value="returns">Returns & Refunds</option>
                <option value="technical">Technical Support</option>
                <option value="feedback">Feedback & Suggestions</option>
                <option value="partnership">Partnership Opportunities</option>
              </select>
            </div>

            <div className="form-group" style={{ marginBottom: '2rem' }}>
              <label className="form-label">Message *</label>
              <textarea
                name="message"
                value={formData.message}
                onChange={handleInputChange}
                className="form-control"
                rows="6"
                placeholder="Tell us how we can help you..."
                required
                style={{ resize: 'vertical' }}
              ></textarea>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={isSubmitting}
              style={{ 
                width: '100%', 
                padding: '12px',
                fontSize: '16px',
                fontWeight: '600'
              }}
            >
              {isSubmitting ? 'Sending Message...' : 'Send Message'}
            </button>
          </form>
        </div>
      </div>

      {/* FAQ Section */}
      <div className="card" style={{ marginBottom: '3rem' }}>
        <h2 style={{ marginBottom: '2rem', color: '#333', textAlign: 'center' }}>Frequently Asked Questions</h2>
        
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>
          <div>
            <h4 style={{ color: '#007bff', marginBottom: '1rem' }}>How can I track my order?</h4>
            <p style={{ color: '#666', lineHeight: '1.6' }}>
              You can track your order by logging into your account and visiting the "Orders" section. 
              You'll receive tracking updates via email as well.
            </p>
          </div>

          <div>
            <h4 style={{ color: '#007bff', marginBottom: '1rem' }}>What is your return policy?</h4>
            <p style={{ color: '#666', lineHeight: '1.6' }}>
              We offer a 30-day return policy for most items. Products must be unused and in original packaging. 
              Contact our support team to initiate a return.
            </p>
          </div>

          <div>
            <h4 style={{ color: '#007bff', marginBottom: '1rem' }}>Do you ship internationally?</h4>
            <p style={{ color: '#666', lineHeight: '1.6' }}>
              Currently, we ship to all major cities in India. We're working on expanding our international 
              shipping options.
            </p>
          </div>

          <div>
            <h4 style={{ color: '#007bff', marginBottom: '1rem' }}>How long does shipping take?</h4>
            <p style={{ color: '#666', lineHeight: '1.6' }}>
              Standard shipping takes 3-5 business days. Express shipping (1-2 days) is available for select 
              locations at an additional cost.
            </p>
          </div>

          <div>
            <h4 style={{ color: '#007bff', marginBottom: '1rem' }}>Can I cancel my order?</h4>
            <p style={{ color: '#666', lineHeight: '1.6' }}>
              Orders can be cancelled within 2 hours of placement if they haven't been shipped yet. 
              Contact us immediately if you need to cancel.
            </p>
          </div>

          <div>
            <h4 style={{ color: '#007bff', marginBottom: '1rem' }}>Do you offer size exchanges?</h4>
            <p style={{ color: '#666', lineHeight: '1.6' }}>
              Yes! If you need a different size, you can request an exchange within 30 days of delivery. 
              We'll cover the return shipping cost.
            </p>
          </div>
        </div>
      </div>


    </div>
  );
};

export default Contact;
