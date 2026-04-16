import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { getUserInitials } from "@/lib/userDisplay";

export interface UserAvatarProps {
  avatarUrl?: string | null;
  name?: string | null;
  /** Za inicijale kad nema imena (npr. header) */
  email?: string | null;
  className?: string;
  /** npr. h-8 w-8 */
  sizeClassName?: string;
  alt?: string;
}

export function UserAvatar({
  avatarUrl,
  name,
  email,
  className,
  sizeClassName = "h-8 w-8",
  alt = "",
}: UserAvatarProps) {
  const initials = getUserInitials(name, email);

  return (
    <Avatar className={cn(sizeClassName, className)}>
      {avatarUrl ? (
        <AvatarImage src={avatarUrl} alt={alt || name || "Avatar"} className="object-cover" />
      ) : null}
      <AvatarFallback className="bg-primary/15 text-primary text-xs font-medium">{initials}</AvatarFallback>
    </Avatar>
  );
}
