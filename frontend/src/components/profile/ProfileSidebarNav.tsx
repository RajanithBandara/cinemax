'use client';

import Link from 'next/link';
import { usePathname, useParams } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Separator } from '@/components/ui/separator';

const navItems = [
  { key: 'general', label: 'General', hrefSuffix: '/General' },
  { key: 'preferences', label: 'Preferences', hrefSuffix: '/Preferences' },
  { key: 'security', label: 'Security', hrefSuffix: '/Security' },
];

export function ProfileSidebarNav() {
  const pathname = usePathname();
  const params = useParams<{ id: string }>();
  const userId = params?.id;

  return (
    <aside className="w-full md:w-64">
      <div className="rounded-xl border bg-card">
        <div className="px-4 py-4">
          <div className="text-sm font-semibold">Profile settings</div>
          <div className="text-xs text-muted-foreground truncate">User: {userId}</div>
        </div>
        <Separator />
        <nav className="p-2">
          <ul className="space-y-1">
            {navItems.map((item) => {
              const href = `/profile/${userId}${item.hrefSuffix}`;
              const active = pathname === href;
              return (
                <li key={item.key}>
                  <Link
                    href={href}
                    className={cn(
                      'block rounded-md px-3 py-2 text-sm transition-colors',
                      active
                        ? 'bg-primary text-primary-foreground'
                        : 'hover:bg-accent hover:text-accent-foreground'
                    )}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </aside>
  );
}
