import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { PageHeader } from "@/components/page-header";
import { Pinyin } from "@/components/pinyin";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter,
} from "@/components/ui/dialog";
import { useAuth } from "@/hooks/use-auth";
import {
  useLists,
  useCreateList,
  useDeleteList,
  useVocabulary,
  useRemoveFromVocabulary,
  useVocabStats,
} from "@/hooks/use-vocabulary";
import { Loader2, Plus, Star, Trash2, ChevronLeft } from "lucide-react";

export const Route = createFileRoute("/lists")({
  head: () => ({
    meta: [
      { title: "Vocabulary Lists · Yǔ" },
      { name: "description", content: "Organize your saved Mandarin vocabulary into custom lists." },
      { property: "og:title", content: "Vocabulary Lists · Yǔ" },
      { property: "og:description", content: "Your personal Chinese vocabulary collections." },
    ],
  }),
  component: Lists,
});

function Lists() {
  const { user, loading } = useAuth();
  const [selected, setSelected] = useState<{ id: string; name: string } | null>(null);

  if (loading) return <div className="grid min-h-[50vh] place-items-center"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>;
  if (!user) return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-8 sm:py-12">
      <PageHeader eyebrow="Vocabulary" title="Lists" description="Sign in to create and manage your lists." />
      <div className="card-elevated mt-8 p-8 text-center">
        <Button asChild className="rounded-full"><Link to="/account">Sign in</Link></Button>
      </div>
    </div>
  );

  if (selected) return <ListDetail list={selected} onBack={() => setSelected(null)} />;
  return <ListsOverview onOpen={setSelected} />;
}

function ListsOverview({ onOpen }: { onOpen: (l: { id: string; name: string }) => void }) {
  const { data: lists, isFetching } = useLists();
  const { data: stats } = useVocabStats();

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-8 sm:py-12">
      <PageHeader
        eyebrow="Vocabulary"
        title="Lists"
        description="Organize your saved words into collections."
        actions={<NewListDialog />}
      />

      <section className="mt-8 grid gap-3 sm:grid-cols-4">
        <QuickTile title="All saved" hint={`${stats?.total ?? 0} words`} to="/lists" onClick={() => onOpen({ id: "__all", name: "All saved" })} accent="jade" />
        <QuickTile title="Favorites" hint={`${stats ? "Starred words" : "—"}`} to="/lists" onClick={() => onOpen({ id: "__fav", name: "Favorites" })} accent="gold" />
        <QuickTile title="Due today" hint={`${stats?.due ?? 0} cards`} to="/lists" onClick={() => onOpen({ id: "__due", name: "Due today" })} />
        <QuickTile title="Mastered" hint={`${stats?.mastered ?? 0} words`} to="/lists" onClick={() => onOpen({ id: "__mastered", name: "Mastered" })} />
      </section>

      <section className="mt-8">
        <h2 className="font-display text-xl">Your lists</h2>
        {isFetching && !lists ? (
          <div className="mt-6 grid place-items-center py-16"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
        ) : (lists?.length ?? 0) === 0 ? (
          <div className="card-elevated mt-4 p-8 text-center">
            <div className="font-hans text-6xl text-primary/25">列</div>
            <p className="mt-3 text-sm text-muted-foreground">No lists yet. Create one to group vocabulary by theme.</p>
            <div className="mt-4"><NewListDialog /></div>
          </div>
        ) : (
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {lists!.map((l) => (
              <button
                key={l.id}
                onClick={() => onOpen({ id: l.id, name: l.name })}
                className="card-elevated group relative flex flex-col p-6 text-left transition hover:shadow-[var(--shadow-lift)]"
              >
                <div className="flex items-start justify-between">
                  <div className="font-display text-2xl">{l.name}</div>
                  <div className="font-hans text-3xl text-primary/25 transition group-hover:text-primary/50">册</div>
                </div>
                {l.description && <p className="mt-2 text-sm text-muted-foreground">{l.description}</p>}
                <div className="mt-6 text-xs text-muted-foreground">{l.word_count ?? 0} words</div>
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function QuickTile({ title, hint, onClick, accent }: { title: string; hint: string; to: string; onClick: () => void; accent?: "jade" | "gold" }) {
  const bg =
    accent === "gold" ? "bg-[color-mix(in_oklab,var(--gold)_18%,var(--card))]" :
    accent === "jade" ? "bg-[color-mix(in_oklab,var(--jade)_15%,var(--card))]" : "bg-card";
  return (
    <button onClick={onClick} className={`card-elevated ${bg} p-5 text-left transition hover:shadow-[var(--shadow-lift)]`}>
      <div className="font-display text-xl">{title}</div>
      <div className="mt-1 text-xs text-muted-foreground">{hint}</div>
    </button>
  );
}

function NewListDialog() {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const create = useCreateList();
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="rounded-full"><Plus className="mr-1 h-4 w-4" /> New list</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader><DialogTitle>Create a list</DialogTitle></DialogHeader>
        <form
          className="space-y-3"
          onSubmit={async (e) => {
            e.preventDefault();
            if (!name.trim()) return;
            await create.mutateAsync({ name: name.trim(), description: description.trim() || undefined });
            setName(""); setDescription(""); setOpen(false);
          }}
        >
          <Input placeholder="List name" value={name} onChange={(e) => setName(e.target.value)} autoFocus />
          <Input placeholder="Description (optional)" value={description} onChange={(e) => setDescription(e.target.value)} />
          <DialogFooter>
            <Button type="submit" disabled={create.isPending}>
              {create.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              Create
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function ListDetail({ list, onBack }: { list: { id: string; name: string }; onBack: () => void }) {
  const filter =
    list.id === "__all" ? {} :
    list.id === "__fav" ? { favorites: true } :
    list.id === "__due" ? { dueOnly: true } :
    list.id === "__mastered" ? { status: "mastered" as const } :
    { listId: list.id };
  const { data, isFetching } = useVocabulary(filter);
  const remove = useRemoveFromVocabulary();
  const del = useDeleteList();
  const isCustom = !list.id.startsWith("__");

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-8 sm:py-12">
      <button onClick={onBack} className="mb-2 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ChevronLeft className="h-4 w-4" /> Lists
      </button>
      <PageHeader
        eyebrow="List"
        title={list.name}
        description={`${data?.length ?? 0} words`}
        actions={
          <div className="flex gap-2">
            <Button asChild variant="outline" className="rounded-full">
              <Link to="/practice">Practice this</Link>
            </Button>
            {isCustom && (
              <Button
                variant="ghost"
                className="rounded-full text-destructive"
                onClick={async () => {
                  if (confirm("Delete this list? Words stay in your vocabulary.")) {
                    await del.mutateAsync(list.id);
                    onBack();
                  }
                }}
              ><Trash2 className="mr-1 h-4 w-4" /> Delete</Button>
            )}
          </div>
        }
      />

      {isFetching && !data ? (
        <div className="mt-10 grid place-items-center"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
      ) : (data?.length ?? 0) === 0 ? (
        <div className="card-elevated mt-8 p-8 text-center">
          <p className="text-sm text-muted-foreground">No words in this list yet.</p>
          <Button asChild className="mt-4 rounded-full"><Link to="/dictionary">Find words</Link></Button>
        </div>
      ) : (
        <ul className="mt-6 grid gap-3">
          {data!.map((v) => (
            <li key={v.id} className="card-elevated p-4">
              <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4">
                <Link to="/character/$char" params={{ char: v.entry.simplified }} className="font-hans text-3xl hover:text-primary">
                  {v.entry.simplified}
                </Link>
                <div className="min-w-0">
                  <Pinyin pinyin={v.entry.pinyin} className="text-sm" />
                  <div className="truncate text-sm text-muted-foreground">{v.entry.definitions?.[0]}</div>
                </div>
                <div className="flex items-center gap-2">
                  {v.is_favorite && <Star className="h-4 w-4 fill-[color:var(--gold)] text-[color:var(--gold)]" />}
                  <Button variant="ghost" size="icon" className="rounded-full text-muted-foreground" onClick={() => remove.mutate(v.entry.id)} aria-label="Remove">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
