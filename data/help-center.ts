import {
  ShoppingCart,
  Truck,
  CreditCard,
  Pizza,
  Shield,
} from 'lucide-react';

interface FAQ {
  id: number;
  question: string;
  answer: string;
  category: string;
}

export interface HelpCategory {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
  color: string;
  count: number;
}

export const faqs: FAQ[] = [
  {
    id: 1,
    question: 'How do I place an order?',
    answer:
      'You can place an order through our website by browsing our menu, adding items to your cart, and proceeding to checkout. You can also call us at +91 9847000000 for phone orders.',
    category: 'ordering',
  },
  {
    id: 2,
    question: 'What are your delivery hours?',
    answer:
      'We deliver daily from 11AM to 11PM. Orders placed outside these hours will be scheduled for the next available delivery slot.',
    category: 'delivery',
  },
  {
    id: 3,
    question: 'How long does delivery take?',
    answer:
      'Our average delivery time is 25 minutes. However, delivery times may vary based on your location and order volume. You can track your order in real-time after placing it.',
    category: 'delivery',
  },
  {
    id: 4,
    question: 'What payment methods do you accept?',
    answer:
      'We accept all major credit cards, debit cards, UPI, net banking, and cash on delivery. All online payments are secured with SSL encryption.',
    category: 'payment',
  },
  {
    id: 5,
    question: 'Can I cancel or modify my order?',
    answer:
      'You can cancel or modify your order within 5 minutes of placing it. After that, please contact us immediately at +91 9847000000. Once the order is being prepared, modifications may not be possible.',
    category: 'ordering',
  },
  {
    id: 6,
    question: 'Do you offer vegetarian options?',
    answer:
      'Yes! We have a wide variety of vegetarian pizzas and options. You can filter vegetarian items on our menu page. All vegetarian items are clearly marked.',
    category: 'menu',
  },
  {
    id: 7,
    question: 'How do I track my order?',
    answer:
      'After placing an order, you will receive a confirmation email and SMS with your order number. You can track your order status in real-time through the order tracking page or by calling us.',
    category: 'delivery',
  },
  {
    id: 8,
    question: 'What is your refund policy?',
    answer:
      'If you are not satisfied with your order, please contact us within 30 minutes of delivery. We will investigate and provide a full refund or replacement based on the issue. Refunds are processed within 5-7 business days.',
    category: 'payment',
  },
  {
    id: 9,
    question: 'Do you have gluten-free options?',
    answer:
      'Yes, we offer gluten-free pizza bases. Please mention this when placing your order. Note that while we take precautions, our kitchen handles gluten-containing ingredients.',
    category: 'menu',
  },
  {
    id: 10,
    question: 'How do I create an account?',
    answer:
      'Click on "Sign Up" in the top navigation, fill in your details, and verify your email. Having an account allows you to track orders, save addresses, and access exclusive deals.',
    category: 'account',
  },
  {
    id: 11,
    question: 'Can I order for a large group or event?',
    answer:
      'Absolutely! For orders of 10+ pizzas or catering events, please call us at +91 9847000000 at least 24 hours in advance. We offer special pricing for bulk orders.',
    category: 'ordering',
  },
  {
    id: 12,
    question: 'What areas do you deliver to?',
    answer:
      'We currently deliver within a 10km radius of our location in Idapally, EKM. Enter your address during checkout to check if we deliver to your area. We are expanding our delivery zones regularly.',
    category: 'delivery',
  },
];

export const helpCategories: HelpCategory[] = [
  {
    icon: ShoppingCart,
    title: 'Ordering',
    description: 'How to place and manage orders',
    color: 'red',
    count: 4,
  },
  {
    icon: Truck,
    title: 'Delivery',
    description: 'Delivery times, tracking, and areas',
    color: 'orange',
    count: 4,
  },
  {
    icon: CreditCard,
    title: 'Payment',
    description: 'Payment methods and refunds',
    color: 'yellow',
    count: 2,
  },
  {
    icon: Pizza,
    title: 'Menu',
    description: 'Menu items and dietary options',
    color: 'red',
    count: 2,
  },
  {
    icon: Shield,
    title: 'Account',
    description: 'Account setup and management',
    color: 'orange',
    count: 1,
  },
];