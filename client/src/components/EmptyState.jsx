import { Search, Package, ThumbsUp } from 'lucide-react';

const icons = { search: Search, package: Package, thumbs: ThumbsUp };

export default function EmptyState({ icon = 'package', title, description, action, actionLabel }) {
  const Icon = icons[icon] || Package;
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-400 mb-4">
        <Icon className="w-8 h-8" />
      </div>
      <h3 className="text-lg font-semibold text-text mb-2">{title}</h3>
      <p className="text-muted text-sm max-w-xs">{description}</p>
      {action && actionLabel && (
        <button
          onClick={action}
          className="mt-6 btn indigo"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
