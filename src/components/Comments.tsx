import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { useSession } from "@/hooks/useSession";
import { getComments } from "@/lib/catalog.functions";
import { postComment } from "@/lib/user.functions";

export function Comments({ animeId, episodeId }: { animeId?: number; episodeId?: number }) {
  const { user } = useSession();
  const load = useServerFn(getComments);
  const send = useServerFn(postComment);
  const queryClient = useQueryClient();
  const [body, setBody] = useState("");
  const key = ["comments", animeId ?? null, episodeId ?? null];

  const { data } = useQuery({
    queryKey: key,
    queryFn: () => load({ data: { ...(animeId ? { animeId } : {}), ...(episodeId ? { episodeId } : {}) } }),
  });

  return (
    <section className="space-y-4">
      <h2 className="text-lg font-bold">Discussion</h2>

      {user ? (
        <form
          onSubmit={async (event) => {
            event.preventDefault();
            if (!body.trim()) return;
            try {
              await send({
                data: { ...(animeId ? { animeId } : {}), ...(episodeId ? { episodeId } : {}), body },
              });
              setBody("");
              await queryClient.invalidateQueries({ queryKey: key });
            } catch {
              toast.error("Could not post your comment");
            }
          }}
          className="space-y-2"
        >
          <label htmlFor="comment" className="sr-only">Add a comment</label>
          <textarea
            id="comment"
            value={body}
            onChange={(event) => setBody(event.target.value)}
            rows={3}
            maxLength={2000}
            placeholder="Share your thoughts — no spoilers please."
            className="w-full rounded-xl border border-border bg-surface p-3 text-sm focus:border-primary focus:outline-none"
          />
          <button type="submit" className="rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">
            Post comment
          </button>
        </form>
      ) : (
        <p className="text-sm text-muted-foreground">
          <Link to="/auth" className="text-primary hover:underline">Sign in</Link> to join the discussion.
        </p>
      )}

      <ul className="space-y-3">
        {(data ?? []).map((comment) => {
          const profile = comment.profiles as unknown as { display_name: string | null; avatar_url: string | null } | null;
          return (
            <li key={comment.id} className="rounded-xl border border-border/70 bg-surface/60 p-3">
              <div className="flex items-center gap-2">
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-surface-2 text-xs font-semibold">
                  {(profile?.display_name ?? "A").charAt(0).toUpperCase()}
                </span>
                <span className="truncate text-sm font-medium">{profile?.display_name ?? "AnimeSat user"}</span>
                <span className="text-xs text-muted-foreground">
                  {new Date(comment.created_at as string).toLocaleDateString()}
                </span>
              </div>
              <p className="mt-2 whitespace-pre-wrap text-sm text-foreground/90">{comment.body}</p>
            </li>
          );
        })}
        {!(data ?? []).length ? <li className="text-sm text-muted-foreground">No comments yet.</li> : null}
      </ul>
    </section>
  );
}
