import { LucideIcon } from 'lucide-react';

interface InfoCardProps {
  title: string;
  description: string;
  icon: LucideIcon;
}

const InfoCard: React.FC<InfoCardProps> = ({
  title,
  description,
  icon: Icon,
}) => {
  return (
    <div className="bg-card text-card-foreground border-border shadow-xs rounded-lg border">
      <div className="flex flex-col space-y-1.5 p-6">
        <h3 className="text-2xl font-semibold leading-none tracking-tight">
          {title}
        </h3>
        <p className="text-muted-foreground text-sm">{description}</p>
      </div>
      <div className="p-6 pt-0">
        <div className="flex size-12 items-center justify-center rounded-lg bg-[#E5F5EE]">
          <Icon className="size-6 text-[#009E5F]" />
        </div>
      </div>
    </div>
  );
};

InfoCard.displayName = 'InfoCard';

export default InfoCard;
