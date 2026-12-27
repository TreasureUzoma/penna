"use client";

import { useState } from "react";

interface NewsletterAvatarProps {
  name: string;
  avatarUrl?: string | null;
  className?: string;
}

export const NewsletterAvatar = ({
  name,
  avatarUrl,
  className,
}: NewsletterAvatarProps) => {
  const [imageFailed, setImageFailed] = useState(false);

  const initial = name.trim().charAt(0).toUpperCase();

  if (avatarUrl && !imageFailed) {
    return (
      <img
        src={avatarUrl}
        alt={`Avatar for ${name}`}
        onError={() => setImageFailed(true)}
        className={
          className ??
          "mx-auto mb-6 h-20 w-20 rounded-md border border-border object-cover"
        }
      />
    );
  }

  return (
    <div
      aria-hidden="true"
      className={
        className ??
        "mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-md border border-border bg-primary/5 text-2xl font-semibold text-primary"
      }
    >
      {initial}
    </div>
  );
};
