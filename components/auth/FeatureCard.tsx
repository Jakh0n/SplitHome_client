interface FeatureCardProps {
  emoji: string;
  title: string;
  description: string;
}

export function FeatureCard(props: FeatureCardProps) {
  return (
    <div className="group flex items-start gap-4 rounded-xl bg-white/60 p-4 backdrop-blur-sm transition-all duration-300 hover:bg-white/80 hover:shadow-lg">
      <span className="text-2xl">{props.emoji}</span>
      <div>
        <h3 className="font-semibold text-gray-800">{props.title}</h3>
        <p className="text-sm text-gray-600">{props.description}</p>
      </div>
    </div>
  );
}

