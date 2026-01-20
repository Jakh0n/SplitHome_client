import { AuthLogo } from './AuthLogo';
import { FeatureCard } from './FeatureCard';

const features = [
  {
    emoji: '🏠',
    title: 'Create Your Home',
    description: 'Set up your shared apartment in seconds',
  },
  {
    emoji: '💸',
    title: 'Track Expenses',
    description: 'Add bills and split them fairly',
  },
  {
    emoji: '⚖️',
    title: 'Auto Balance',
    description: 'See who owes what instantly',
  },
];

export function AuthBranding() {
  return (
    <div className="hidden lg:flex lg:w-1/2 flex-col justify-center px-12 xl:px-20">
      <div className="mb-8">
        <AuthLogo size="md" />
      </div>

      <h1 className="mb-4 text-4xl font-bold leading-tight text-gray-800 xl:text-5xl">
        Split expenses with roommates,{' '}
        <span className="bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
          effortlessly
        </span>
      </h1>
      <p className="mb-10 text-lg text-gray-600">
        Track shared apartment costs, settle balances, and keep everyone happy
      </p>

      <div className="space-y-4">
        {features.map((feature) => (
          <FeatureCard
            key={feature.title}
            emoji={feature.emoji}
            title={feature.title}
            description={feature.description}
          />
        ))}
      </div>
    </div>
  );
}

