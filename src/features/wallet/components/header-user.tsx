import { Avatar } from "@/shared/ui/avatar";

/** Signed-in person in the header: avatar always, first name from small tablets up. */
export function HeaderUser({ name }: { name: string }) {
  return (
    <div className="flex items-center gap-2">
      <Avatar name={name} />
      <span className="hidden text-caption font-medium text-text sm:inline">
        {name.split(" ")[0]}
      </span>
    </div>
  );
}
