import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import {
  useLists,
  useCreateList,
  useEntryListMemberships,
  useToggleListMembership,
  useAddToVocabulary,
} from "@/hooks/use-vocabulary";
import { useAuth } from "@/hooks/use-auth";
import { Link } from "@tanstack/react-router";
import { FolderPlus, Loader2, Plus } from "lucide-react";

export function AddToListButton({ entryId }: { entryId: number }) {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const { data: lists } = useLists();
  const { data: memberships } = useEntryListMemberships(open ? entryId : null);
  const addVocab = useAddToVocabulary();
  const toggle = useToggleListMembership();
  const create = useCreateList();

  if (!user) {
    return (
      <Button asChild variant="ghost" size="icon" className="rounded-full" aria-label="Add to list">
        <Link to="/account"><FolderPlus className="h-4 w-4" /></Link>
      </Button>
    );
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="rounded-full" aria-label="Add to list">
          <FolderPlus className="h-4 w-4" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-64 p-3" align="end">
        <div className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
          Save to list
        </div>
        <div className="mt-2 max-h-56 space-y-1 overflow-y-auto">
          {(lists ?? []).length === 0 && (
            <p className="py-2 text-xs text-muted-foreground">No lists yet.</p>
          )}
          {(lists ?? []).map((l) => {
            const checked = memberships?.has(l.id) ?? false;
            return (
              <label
                key={l.id}
                className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-muted"
              >
                <Checkbox
                  checked={checked}
                  onCheckedChange={async (v) => {
                    await addVocab.mutateAsync(entryId).catch(() => {});
                    toggle.mutate({ listId: l.id, entryId, include: !!v });
                  }}
                />
                <span className="truncate text-sm">{l.name}</span>
                <span className="ml-auto text-[10px] text-muted-foreground">{l.word_count}</span>
              </label>
            );
          })}
        </div>
        <form
          className="mt-3 flex gap-1"
          onSubmit={async (e) => {
            e.preventDefault();
            if (!name.trim()) return;
            const list = await create.mutateAsync({ name: name.trim() });
            setName("");
            await addVocab.mutateAsync(entryId).catch(() => {});
            toggle.mutate({ listId: list.id, entryId, include: true });
          }}
        >
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="New list…"
            className="h-8 rounded-lg text-sm"
          />
          <Button type="submit" size="sm" className="h-8 rounded-lg px-2" disabled={create.isPending}>
            {create.isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />}
          </Button>
        </form>
      </PopoverContent>
    </Popover>
  );
}
