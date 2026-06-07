const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
require('dotenv').config();

module.exports = {
	data: new SlashCommandBuilder()
		.setName('checkfilter')
		.setDescription('Check if a website is blocked by the Nexos filter system')
		.addStringOption(option =>
			option
				.setName('url')
				.setDescription('The website URL to check (e.g., example.com or https://example.com)')
				.setRequired(true)
		),

	async execute(interaction) {
		try {
			await interaction.deferReply();

			const userUrl = interaction.options.getString('url');
			
			let normalizedUrl = userUrl;
			if (!normalizedUrl.startsWith('http://') && !normalizedUrl.startsWith('https://')) {
				normalizedUrl = `https://${normalizedUrl}`;
			}

			let url;
			try {
				url = new URL(normalizedUrl);
			} catch (error) {
				return await interaction.editReply({
					embeds: [
						new EmbedBuilder()
							.setColor(0xFF6B6B)
							.setTitle('❌ Invalid URL')
							.setDescription(`The URL you provided is not valid: \`${userUrl}\``)
							.setFooter({ text: 'Nexos Filter Checker' })
							.setTimestamp()
					]
				});
			}

			const response = await fetch(
				`https://api.nexos-filterchecker.com/check?url=${encodeURIComponent(url.hostname)}`,
				{
					method: 'GET',
					headers: {
						'Authorization': `Bearer ${process.env.NEXOS_API_KEY}`,
						'Content-Type': 'application/json'
					}
				}
			);

			if (!response.ok) {
				if (response.status === 401) {
					return await interaction.editReply({
						embeds: [
							new EmbedBuilder()
								.setColor(0xFF6B6B)
								.setTitle('❌ Authentication Error')
								.setDescription('The API key is invalid or has expired. Please contact an administrator.')
								.setFooter({ text: 'Nexos Filter Checker' })
								.setTimestamp()
						]
					});
				}

				return await interaction.editReply({
					embeds: [
						new EmbedBuilder()
							.setColor(0xFF6B6B)
							.setTitle('❌ API Error')
							.setDescription(`Failed to check the filter status. Status code: ${response.status}`)
							.setFooter({ text: 'Nexos Filter Checker' })
							.setTimestamp()
					]
				});
			}

			const data = await response.json();

			const isBlocked = data.blocked === true;

			const embed = new EmbedBuilder()
				.setTitle(isBlocked ? '🚫 Blocked' : '✅ Allowed')
				.setColor(isBlocked ? 0xFF0000 : 0x00FF00)
				.addFields(
					{ name: 'Website', value: `\`${url.hostname}\``, inline: false },
					{ name: 'Status', value: isBlocked ? 'This website is blocked' : 'This website is allowed', inline: false },
					{
						name: 'Category',
						value: data.category || 'Unknown',
						inline: true
					},
					{
						name: 'Confidence',
						value: `${(data.confidence * 100 || 0).toFixed(2)}%`,
						inline: true
					}
				)
				.setFooter({ text: 'Nexos Filter Checker' })
				.setTimestamp();

			await interaction.editReply({ embeds: [embed] });

		} catch (error) {
			console.error('Error executing checkfilter command:', error);

			try {
				await interaction.editReply({
					embeds: [
						new EmbedBuilder()
							.setColor(0xFF6B6B)
							.setTitle('❌ Service Unavailable')
							.setDescription(
								'The Nexos Filter Checker service is currently unavailable. Please try again later.'
							)
							.setFooter({ text: 'Nexos Filter Checker' })
							.setTimestamp()
					]
				});
			} catch (replyError) {
				console.error('Error sending error reply:', replyError);
			}
		}
	}
};
