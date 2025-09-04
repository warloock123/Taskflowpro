import { cn } from "@/lib/utils";

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  gradient?: boolean;
  hover?: boolean;
}

export function GlassCard({ 
  children, 
  className = "", 
  gradient = false,
  hover = true 
}: GlassCardProps) {
  return (
    <div
      className={cn(
        "glass-effect rounded-lg transition-all duration-300",
        gradient && "bg-gradient-glass",
        hover && "hover:scale-105 hover:-translate-y-2 hover:shadow-xl",
        className
      )}
    >
      {children}
    </div>
  );
}
