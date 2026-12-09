import { EmbedBuilder } from "discord.js";
import { WSlashCommand } from "../types/w-slash-command";
import { Bot } from "../bot/client";

export default function command(): WSlashCommand {
  return {
    name: "add-bot",
    description: "Add the bot to your server or your account",
    execute: async (interaction) => {
      const { clientId } = await Bot.instance.getCredentials();
      const permissions = 274877925376; // Covers: SEND_MESSAGES, SEND_MESSAGES_IN_THREADS, EMBED_LINKS
      await interaction.reply({
        embeds: [
          new EmbedBuilder()
            .setTitle("Add this bot")
            .setFields(
              {
                name: "Add to a server",
                value: `https://discord.com/oauth2/authorize?client_id=${clientId}&permissions=${permissions}&integration_type=0&scope=bot`,
              },
              {
                name: "Add to your account (use in DMs and any server)",
                value: `https://discord.com/oauth2/authorize?client_id=${clientId}&integration_type=1&scope=applications.commands`,
              }
            )
            .setThumbnail(interaction.client.user?.displayAvatarURL() || null)
            .setColor("DarkButNotBlack"),
        ],
      });
    },
  };
}
