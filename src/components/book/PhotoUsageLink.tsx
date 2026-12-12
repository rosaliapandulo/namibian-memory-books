import type { StudioPhotoLocation } from "@/lib/book/studio";

export function PhotoUsageLink({ name, locations, onGo }: {
  name: string; locations: StudioPhotoLocation[]; onGo: (location: StudioPhotoLocation) => void;
}) {
  const first = locations[0];
  if (!first) return null;
  if (locations.length === 1) return <button type="button" className="min-h-11 w-full text-xs underline"
    aria-label={`Go to ${first.label} for ${name}`} onClick={() => onGo(first)}>{first.label}</button>;
  return <select className="min-h-11 w-full rounded-md border border-border bg-card text-xs"
    aria-label={`Where ${name} is used`} value="" onChange={event => {
      const destination = locations.find(location => location.label === event.target.value);
      if (destination) onGo(destination);
    }}>
    <option value="" disabled>Used ×{locations.length}</option>
    {locations.map(location => <option key={location.label} value={location.label}>{location.label}</option>)}
  </select>;
}
