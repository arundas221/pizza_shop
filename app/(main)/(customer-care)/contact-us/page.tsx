'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { Mail, Phone, Clock, Send, MessageSquare, User, MapPin } from 'lucide-react';

export default function ContactUsPage() {
	const [formData, setFormData] = useState({
		name: '',
		email: '',
		phone: '',
		subject: '',
		message: '',
	});
	const [isSubmitting, setIsSubmitting] = useState(false);

	const handleChange = (
		e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
	) => {
		setFormData({
			...formData,
			[e.target.name]: e.target.value,
		});
	};

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		setIsSubmitting(true);

		setTimeout(() => {
      toast.success('Message Sent!', {
        description: 'We\'ll get back to you within 24 hours.',
        duration: 5000,
      });
      setFormData({
        name: '',
        email: '',
        phone: '',
        subject: '',
        message: '',
      });
      setIsSubmitting(false);
    }, 1000);
	};

	return (
    <>
      <div className='min-h-screen bg-gradient-to-br from-red-50/30 via-orange-50/20 to-yellow-50/30 dark:from-red-950/10 dark:via-orange-950/10 dark:to-yellow-950/10'>
        {/* Header Section */}
        <section className='relative overflow-hidden bg-gradient-to-br from-red-600/10 via-orange-500/10 to-yellow-500/10 dark:from-red-900/20 dark:via-orange-900/20 dark:to-yellow-900/20'>
          <div className='absolute inset-0 bg-[url("data:image/svg+xml,%3Csvg width="60" height="60" viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg"%3E%3Cg fill="none" fill-rule="evenodd"%3E%3Cg fill="%23f59e0b" fill-opacity="0.05"%3E%3Ccircle cx="30" cy="30" r="4"/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")] opacity-30'></div>

          <div className='relative container mx-auto px-4 py-12 sm:py-16 lg:py-20'>
            <div className='text-center space-y-4'>
              <div className='inline-flex items-center justify-center w-16 h-16 sm:w-20 sm:h-20 bg-gradient-to-br from-red-500 via-orange-500 to-yellow-500 rounded-2xl sm:rounded-3xl mb-4 shadow-lg'>
                <MessageSquare className='w-8 h-8 sm:w-10 sm:h-10 text-white' />
              </div>
              <h1 className='text-4xl sm:text-5xl lg:text-6xl font-black leading-tight'>
                <span className='bg-gradient-to-r from-red-600 via-orange-500 to-yellow-500 bg-clip-text text-transparent'>
                  Contact Us
                </span>
              </h1>
              <p className='text-lg sm:text-xl md:text-2xl text-gray-600 dark:text-gray-300 max-w-2xl mx-auto leading-relaxed'>
                We&apos;d love to hear from you! Get in touch with our team
              </p>
              <div className='w-32 h-1 bg-gradient-to-r from-red-500 via-orange-500 to-yellow-500 mx-auto rounded-full mt-4'></div>
            </div>
          </div>
        </section>

        {/* Main Content */}
        <main className='container mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16'>
          <div className='grid lg:grid-cols-2 gap-8 lg:gap-12'>
            {/* Contact Information */}
            <div className='space-y-8'>
              <div>
                <h2 className='text-2xl sm:text-3xl font-black mb-6'>
                  <span className='bg-gradient-to-r from-red-600 via-orange-500 to-yellow-500 bg-clip-text text-transparent'>
                    Get in Touch
                  </span>
                </h2>
                <p className='text-gray-600 dark:text-gray-300 text-lg leading-relaxed mb-8'>
                  Have a question, feedback, or just want to say hello? We&apos;re
                  here to help! Reach out to us through any of the channels below.
                </p>
              </div>

              {/* Contact Cards */}
              <div className='space-y-6'>
                {/* Address */}
                <div className='bg-white dark:bg-gray-900 rounded-2xl sm:rounded-3xl p-6 sm:p-8 shadow-lg border border-gray-100 dark:border-gray-800 hover:shadow-xl transition-all duration-200'>
                  <div className='flex items-start space-x-4'>
                    <div className='w-12 h-12 sm:w-14 sm:h-14 bg-red-100 dark:bg-red-900/30 rounded-xl sm:rounded-2xl flex items-center justify-center flex-shrink-0'>
                      <MapPin className='w-6 h-6 sm:w-7 sm:h-7 text-red-600 dark:text-red-400' />
                    </div>
                    <div>
                      <h3 className='font-bold text-lg sm:text-xl text-gray-900 dark:text-gray-100 mb-2'>
                        Visit Us
                      </h3>
                      <p className='text-gray-700 dark:text-gray-300 font-medium'>
                        123 Pizza Street
                      </p>
                      <p className='text-gray-600 dark:text-gray-400'>
                        Idapally, EKM 683101
                      </p>
                    </div>
                  </div>
                </div>

                {/* Phone */}
                <div className='bg-white dark:bg-gray-900 rounded-2xl sm:rounded-3xl p-6 sm:p-8 shadow-lg border border-gray-100 dark:border-gray-800 hover:shadow-xl transition-all duration-200'>
                  <div className='flex items-start space-x-4'>
                    <div className='w-12 h-12 sm:w-14 sm:h-14 bg-orange-100 dark:bg-orange-900/30 rounded-xl sm:rounded-2xl flex items-center justify-center flex-shrink-0'>
                      <Phone className='w-6 h-6 sm:w-7 sm:h-7 text-orange-600 dark:text-orange-400' />
                    </div>
                    <div>
                      <h3 className='font-bold text-lg sm:text-xl text-gray-900 dark:text-gray-100 mb-2'>
                        Call Us
                      </h3>
                      <a
                        href='tel:+919847000000'
                        className='text-gray-700 dark:text-gray-300 font-medium hover:text-orange-600 dark:hover:text-orange-400 transition-colors'
                      >
                        +91 9847000000
                      </a>
                      <p className='text-gray-600 dark:text-gray-400 text-sm mt-1'>
                        24/7 Order Hotline
                      </p>
                    </div>
                  </div>
                </div>

                {/* Email */}
                <div className='bg-white dark:bg-gray-900 rounded-2xl sm:rounded-3xl p-6 sm:p-8 shadow-lg border border-gray-100 dark:border-gray-800 hover:shadow-xl transition-all duration-200'>
                  <div className='flex items-start space-x-4'>
                    <div className='w-12 h-12 sm:w-14 sm:h-14 bg-yellow-100 dark:bg-yellow-900/30 rounded-xl sm:rounded-2xl flex items-center justify-center flex-shrink-0'>
                      <Mail className='w-6 h-6 sm:w-7 sm:h-7 text-yellow-600 dark:text-yellow-400' />
                    </div>
                    <div>
                      <h3 className='font-bold text-lg sm:text-xl text-gray-900 dark:text-gray-100 mb-2'>
                        Email Us
                      </h3>
                      <a
                        href='mailto:hello@yammypizza.com'
                        className='text-gray-700 dark:text-gray-300 font-medium hover:text-orange-600 dark:hover:text-orange-400 transition-colors break-all'
                      >
                        hello@yammypizza.com
                      </a>
                      <p className='text-gray-600 dark:text-gray-400 text-sm mt-1'>
                        Customer Support
                      </p>
                    </div>
                  </div>
                </div>

                {/* Hours */}
                <div className='bg-white dark:bg-gray-900 rounded-2xl sm:rounded-3xl p-6 sm:p-8 shadow-lg border border-gray-100 dark:border-gray-800 hover:shadow-xl transition-all duration-200'>
                  <div className='flex items-start space-x-4'>
                    <div className='w-12 h-12 sm:w-14 sm:h-14 bg-purple-100 dark:bg-purple-900/30 rounded-xl sm:rounded-2xl flex items-center justify-center flex-shrink-0'>
                      <Clock className='w-6 h-6 sm:w-7 sm:h-7 text-purple-600 dark:text-purple-400' />
                    </div>
                    <div>
                      <h3 className='font-bold text-lg sm:text-xl text-gray-900 dark:text-gray-100 mb-2'>
                        Opening Hours
                      </h3>
                      <p className='text-gray-700 dark:text-gray-300 font-medium'>
                        11AM - 11PM
                      </p>
                      <p className='text-gray-600 dark:text-gray-400 text-sm mt-1'>
                        Daily Delivery Hours
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Contact Form */}
            <div className='bg-white dark:bg-gray-900 rounded-2xl sm:rounded-3xl p-6 sm:p-8 lg:p-10 shadow-lg border border-gray-100 dark:border-gray-800'>
              <h2 className='text-2xl sm:text-3xl font-black mb-6'>
                <span className='bg-gradient-to-r from-red-600 via-orange-500 to-yellow-500 bg-clip-text text-transparent'>
                  Send us a Message
                </span>
              </h2>
              <form onSubmit={handleSubmit} className='space-y-6'>
                {/* Name */}
                <div className='space-y-2'>
                  <Label htmlFor='name' className='text-base font-semibold'>
                    <User className='inline w-4 h-4 mr-2' />
                    Full Name
                  </Label>
                  <Input
                    id='name'
                    name='name'
                    type='text'
                    required
                    value={formData.name}
                    onChange={handleChange}
                    placeholder='John Doe'
                    className='h-12 rounded-xl border-gray-300 dark:border-gray-700 focus:border-orange-500 focus:ring-orange-500/20'
                  />
                </div>

                {/* Email */}
                <div className='space-y-2'>
                  <Label htmlFor='email' className='text-base font-semibold'>
                    <Mail className='inline w-4 h-4 mr-2' />
                    Email Address
                  </Label>
                  <Input
                    id='email'
                    name='email'
                    type='email'
                    required
                    value={formData.email}
                    onChange={handleChange}
                    placeholder='john@example.com'
                    className='h-12 rounded-xl border-gray-300 dark:border-gray-700 focus:border-orange-500 focus:ring-orange-500/20'
                  />
                </div>

                {/* Phone */}
                <div className='space-y-2'>
                  <Label htmlFor='phone' className='text-base font-semibold'>
                    <Phone className='inline w-4 h-4 mr-2' />
                    Phone Number
                  </Label>
                  <Input
                    id='phone'
                    name='phone'
                    type='tel'
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder='+91 9876543210'
                    className='h-12 rounded-xl border-gray-300 dark:border-gray-700 focus:border-orange-500 focus:ring-orange-500/20'
                  />
                </div>

                {/* Subject */}
                <div className='space-y-2'>
                  <Label htmlFor='subject' className='text-base font-semibold'>
                    Subject
                  </Label>
                  <Input
                    id='subject'
                    name='subject'
                    type='text'
                    required
                    value={formData.subject}
                    onChange={handleChange}
                    placeholder='How can we help?'
                    className='h-12 rounded-xl border-gray-300 dark:border-gray-700 focus:border-orange-500 focus:ring-orange-500/20'
                  />
                </div>

                {/* Message */}
                <div className='space-y-2'>
                  <Label htmlFor='message' className='text-base font-semibold'>
                    <MessageSquare className='inline w-4 h-4 mr-2' />
                    Message
                  </Label>
                  <textarea
                    id='message'
                    name='message'
                    required
                    value={formData.message}
                    onChange={handleChange}
                    rows={5}
                    placeholder='Tell us what you need...'
                    className='w-full min-h-[120px] rounded-xl border border-gray-300 dark:border-gray-700 bg-transparent px-4 py-3 text-base shadow-xs transition-[color,box-shadow] outline-none focus-visible:border-orange-500 focus-visible:ring-orange-500/20 focus-visible:ring-[3px] resize-none'
                  />
                </div>

                {/* Submit Button */}
                <Button
                  type='submit'
                  disabled={isSubmitting}
                  className='w-full h-12 sm:h-14 rounded-xl bg-gradient-to-r from-red-500 via-orange-500 to-yellow-500 hover:from-red-600 hover:via-orange-600 hover:to-yellow-600 text-white font-bold shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-105 border-0 text-base sm:text-lg'
                >
                  {isSubmitting ? (
                    <>
                      <div className='w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2'></div>
                      Sending...
                    </>
                  ) : (
                    <>
                      <Send className='w-5 h-5 mr-2' />
                      Send Message
                    </>
                  )}
                </Button>
              </form>
            </div>
          </div>
        </main>
      </div>
    </>
  );
}