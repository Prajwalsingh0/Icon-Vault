// @ts-nocheck
// Server functions for per-user IconVault data (favorites + personal
// collections). Every handler runs behind authMiddleware, so userId always
// comes from the verified session — never from client input.
import { createServerFn } from "@tanstack/react-start";
import { getSql } from "@/lib/db";
import { authMiddleware } from "@/lib/auth/middleware";

const MAX_ICONS = 2000;
const MAX_COLLECTIONS = 100;
const MAX_ITEMS = 500;

function cleanId(value) {
  return typeof value === "string" && value.length > 0 && value.length <= 200 ? value : null;
}

function cleanCollections(input) {
  if (!Array.isArray(input)) return null;
  const out = [];
  for (const item of input.slice(0, MAX_COLLECTIONS)) {
    if (!item || typeof item.slug !== "string" || !/^custom-[a-z0-9]+$/.test(item.slug)) continue;
    if (typeof item.name !== "string" || !item.name.trim()) continue;
    const iconIds = Array.isArray(item.iconIds)
      ? item.iconIds.map(cleanId).filter(Boolean).slice(0, MAX_ITEMS)
      : [];
    out.push({
      slug: item.slug.slice(0, 80),
      name: item.name.trim().slice(0, 48),
      description: typeof item.description === "string" ? item.description.trim().slice(0, 160) : "",
      iconIds,
    });
  }
  return out;
}

export const getUserData = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const sql = await getSql();
    const favRows = await sql.query(
      "select icon_id from user_favorites where user_id = $1 order by created_at",
      [context.userId],
    );
    const colRows = await sql.query(
      "select slug, name, description from user_collections where user_id = $1 order by created_at",
      [context.userId],
    );
    const itemRows = colRows.length
      ? await sql.query(
          "select slug, icon_id, position from user_collection_items where user_id = $1 order by position",
          [context.userId],
        )
      : [];
    const itemsBySlug = new Map();
    for (const row of itemRows) {
      if (!itemsBySlug.has(row.slug)) itemsBySlug.set(row.slug, []);
      itemsBySlug.get(row.slug).push(row.icon_id);
    }
    return {
      favorites: favRows.map((r) => r.icon_id),
      collections: colRows.map((c) => ({
        slug: c.slug,
        name: c.name,
        description: c.description,
        iconIds: itemsBySlug.get(c.slug) ?? [],
      })),
    };
  });

export const saveUserData = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    const userId = context.userId;
    const input = data && typeof data === "object" ? data : {};

    if (Array.isArray(input.favorites)) {
      const ids = input.favorites.map(cleanId).filter(Boolean).slice(0, MAX_ICONS);
      await sql.query("delete from user_favorites where user_id = $1", [userId]);
      for (const id of ids) {
        await sql.query(
          "insert into user_favorites (user_id, icon_id) values ($1, $2) on conflict do nothing",
          [userId, id],
        );
      }
    }

    if (input.collections !== undefined) {
      const collections = cleanCollections(input.collections) ?? [];
      const keep = collections.map((c) => c.slug);
      await sql.query(
        "delete from user_collections where user_id = $1 and not (slug = any($2::text[]))",
        [userId, keep],
      );
      for (const c of collections) {
        await sql.query(
          `insert into user_collections (user_id, slug, name, description)
           values ($1, $2, $3, $4)
           on conflict (user_id, slug) do update set name = excluded.name, description = excluded.description`,
          [userId, c.slug, c.name, c.description],
        );
        await sql.query("delete from user_collection_items where user_id = $1 and slug = $2", [userId, c.slug]);
        for (let i = 0; i < c.iconIds.length; i++) {
          await sql.query(
            "insert into user_collection_items (user_id, slug, icon_id, position) values ($1, $2, $3, $4)",
            [userId, c.slug, c.iconIds[i], i],
          );
        }
      }
    }
    return { ok: true };
  });
