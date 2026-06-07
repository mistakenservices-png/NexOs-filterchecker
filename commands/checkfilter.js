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
			const checkers = data.checkers || [];

			if (!checkers || checkers.length === 0) {
				return await interaction.editReply({
					embeds: [
						new EmbedBuilder()
							.setColor(0xFF6B6B)
							.setTitle('❌ No Data')
							.setDescription(`No filter checker data available for: \`${url.hostname}\``)
							.setFooter({ text: 'Nexos Filter Checker' })
							.setTimestamp()
					]
				});
			}

			const filterList = checkers.map(checker => {
				const emoji = checker.emoji || '🔍';
				const status = checker.blocked ? '✅' : '❌';
				const category = checker.category || 'Unknown';
				return `${emoji} ${checker.name} ▸ ${category} - ${status}`;
			}).join('\n');

			const blockedCount = checkers.filter(c => c.blocked).length;
			const totalCount = checkers.length;

			const embed = new EmbedBuilder()
				.setTitle(`🛡️ Filter Checker Results`)
				.setColor(0x0099FF)
				.addFields(
					{ name: 'Website', value: `\`${url.hostname}\``, inline: false },
					{ name: `Checkers (${blockedCount}/${totalCount} blocked)`, value: filterList || 'No data', inline: false }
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
