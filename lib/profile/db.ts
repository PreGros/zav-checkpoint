import { db } from "@/db";
import { SessionInviteMode } from "./types";

export async function updateSessionInviteMode(userId: string, mode: SessionInviteMode) {
    await db
        .updateTable('user_settings')
        .set({
          session_invite_mode: mode,
        })
        .where('user_id', '=', userId)
        .executeTakeFirstOrThrow()
}

export async function addUserToWhitelist(userId: string, targetedUserId: string) {
    await db
        .insertInto('session_invite_whitelist')
        .values({
          user_id: userId,
          target_user_id: targetedUserId,
        })
        .onConflict((oc) =>
          oc.columns(['user_id', 'target_user_id']).doNothing()
        )
        .execute()
}

export async function removeUserFromWhitelist(userId: string, targetUserId: string) {
    await db
        .deleteFrom('session_invite_whitelist')
        .where('user_id', '=', userId)
        .where('target_user_id', '=', targetUserId)
        .execute()
}

export async function addUserToBlacklist(userId: string, targetUserId: string) {
    await db
        .insertInto('session_invite_blacklist')
        .values({
          user_id: userId,
          target_user_id: targetUserId,
        })
        .onConflict((oc) =>
          oc.columns(['user_id', 'target_user_id']).doNothing()
        )
        .execute()
}

export async function removeUserFromBlacklist(userId: string, targetUserId: string) {
    await db
        .deleteFrom('session_invite_blacklist')
        .where('user_id', '=', userId)
        .where('target_user_id', '=', targetUserId)
        .execute()
}