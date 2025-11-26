// app/routes/pricing.tsx
import type { MetaFunction } from '@remix-run/react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '~/components/ui/Card';
import { Button } from '~/components/ui/Button';
import { Check, Star, Zap, Users, Shield, Globe, CreditCard, MessageSquare, Settings } from 'lucide-react';

export const meta: MetaFunction = () => {
  return [
    { title: 'Plans and Pricing - CodeGenius' },
    { name: 'description', content: 'Choose the perfect plan for your AI development needs with CodeGenius pricing.' },
  ];
};

export default function Pricing() {
  const plans = [
    {
      name: 'Free',
      price: '$0',
      period: 'month',
      description: 'Perfect for exploring our platform',
      credits: '$5 monthly credits',
      features: [
        { icon: <Zap className="h-4 w-4" />, text: 'Deploy to Vercel' },
        { icon: <Settings className="h-4 w-4" />, text: 'Visual Design Mode' },
        { icon: <Globe className="h-4 w-4" />, text: 'GitHub Sync' },
      ],
      buttonText: 'Get Started',
      buttonVariant: 'outline' as const,
      popular: false,
    },
    {
      name: 'Premium',
      price: '$20',
      period: 'month',
      description: 'For power users needing more',
      credits: '$20 monthly credits',
      features: [
        { icon: <CreditCard className="h-4 w-4" />, text: 'Extra credit purchases' },
        { icon: <Globe className="h-4 w-4" />, text: '5x larger attachments' },
        { icon: <Settings className="h-4 w-4" />, text: 'Figma Import' },
        { icon: <Shield className="h-4 w-4" />, text: 'CodeGenius API Access' },
      ],
      buttonText: 'Upgrade to Premium',
      buttonVariant: 'outline' as const,
      popular: true,
    },
    {
      name: 'Team',
      price: '$30',
      period: 'user/month',
      description: 'For collaborative teams',
      credits: '$30 monthly credits per user',
      features: [
        { icon: <Users className="h-4 w-4" />, text: 'Team credit sharing' },
        { icon: <CreditCard className="h-4 w-4" />, text: 'Centralized billing' },
        { icon: <MessageSquare className="h-4 w-4" />, text: 'Team collaboration' },
        { icon: <Shield className="h-4 w-4" />, text: 'CodeGenius API Access' },
      ],
      buttonText: 'Start Team Plan',
      buttonVariant: 'outline' as const,
      popular: false,
    },
    {
      name: 'Enterprise',
      price: 'Custom',
      period: '',
      description: 'For large organizations',
      credits: 'Custom credit allocation',
      features: [
        { icon: <Shield className="h-4 w-4" />, text: 'SAML SSO' },
        { icon: <Users className="h-4 w-4" />, text: 'Team management' },
        { icon: <MessageSquare className="h-4 w-4" />, text: 'Priority support' },
        { icon: <Settings className="h-4 w-4" />, text: 'Custom integrations' },
        { icon: <Globe className="h-4 w-4" />, text: 'Advanced security' },
      ],
      buttonText: 'Contact Sales',
      buttonVariant: 'outline' as const,
      popular: false,
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 py-16">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-16">
          <h1 className="text-5xl md:text-6xl font-bold tracking-tight mb-4 bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-purple-600">
            Plans & Pricing
          </h1>
          <p className="text-xl text-slate-600 dark:text-slate-300 max-w-2xl mx-auto">
            Get started immediately for free. Upgrade for more credits, usage and collaboration.
          </p>
        </div>

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 max-w-7xl mx-auto">
          {plans.map((plan) => (
            <Card
              key={plan.name}
              className={`relative overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-1 ${
                plan.popular
                  ? 'border-2 border-blue-500 dark:border-blue-400 shadow-xl scale-105'
                  : 'border-slate-200 dark:border-slate-700'
              }`}
            >
              {/* Popular Badge */}
              {plan.popular && (
                <div className="absolute top-0 left-0 right-0 bg-gradient-to-r from-blue-500 to-purple-500 text-white py-2 text-center text-sm font-medium">
                  <div className="flex items-center justify-center gap-1">
                    <Star className="h-4 w-4 fill-current" />
                    RECOMMENDED
                  </div>
                </div>
              )}

              {/* Card Content */}
              <CardHeader className={`text-start pb-6 ${plan.popular ? 'pt-10' : 'pt-6'}`}>
                <CardTitle className="text-2xl font-bold">{plan.name}</CardTitle>
                <div className="mt-4">
                  <span className="text-2xl font-bold">{plan.price}</span>
                  {plan.period && <span className="text-lg text-slate-500 dark:text-slate-400">/{plan.period}</span>}
                </div>
                <CardDescription className="text-base mt-2">{plan.description}</CardDescription>
                <div className="mt-2 px-4 py-2 bg-slate-100 dark:bg-slate-800 rounded-lg text-sm font-medium">
                  {plan.credits}
                </div>
              </CardHeader>

              <CardContent className="pb-6">
                <ul className="space-y-3">
                  {plan.features.map((feature, index) => (
                    <li key={index} className="flex items-start">
                      <div className="flex-shrink-0 mt-0.5">
                        <Check className="h-5 w-5 text-green-500" />
                      </div>
                      <div className="ml-3 flex items-center gap-2">
                        {feature.icon}
                        <span className="text-sm">{feature.text}</span>
                      </div>
                    </li>
                  ))}
                </ul>
              </CardContent>

              <CardFooter>
                <Button
                  variant={plan.buttonVariant}
                  className={`w-full py-3 text-base font-medium transition-all ${
                    plan.popular
                      ? 'bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600'
                      : ''
                  }`}
                  size="lg"
                >
                  {plan.buttonText}
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>

        {/* Footer */}
        <div className="text-center mt-16">
          <p className="text-slate-600 dark:text-slate-300">
            Need a custom plan?{' '}
            <a
              href="#"
              className="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 font-medium underline transition-colors"
            >
              Contact sales
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
