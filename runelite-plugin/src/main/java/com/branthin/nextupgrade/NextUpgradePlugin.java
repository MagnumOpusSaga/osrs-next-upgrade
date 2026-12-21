package com.branthin.nextupgrade;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import javax.inject.Inject;
import javax.swing.SwingUtilities;
import lombok.extern.slf4j.Slf4j;
import net.runelite.api.Client;
import net.runelite.api.GameState;
import net.runelite.api.InventoryID;
import net.runelite.api.Item;
import net.runelite.api.ItemComposition;
import net.runelite.api.ItemContainer;
import net.runelite.api.events.ItemContainerChanged;
import net.runelite.client.callback.ClientThread;
import net.runelite.client.eventbus.Subscribe;
import net.runelite.client.game.ItemManager;
import net.runelite.client.plugins.Plugin;
import net.runelite.client.plugins.PluginDescriptor;
import net.runelite.client.ui.ClientToolbar;
import net.runelite.client.ui.NavigationButton;
import net.runelite.client.util.LinkBrowser;

/**
 * 100% RuneLite Plugin Hub compliant read-only Bank & Progression Analyzer.
 * Scans Bank, Equipment and Inventory to:
 *  1. Auto-tag owned progression milestones for https://nextosrsupgrade.com
 *  2. Find High Alchemy items in your bank that beat GE sell price
 *  3. Flag low-ROI gear traps you can sell to fund high-DPS upgrades
 */
@Slf4j
@PluginDescriptor(
    name = "Next OSRS Upgrade",
    description = "Scans your bank for owned milestones, High Alch profits, low-ROI gear traps and syncs with nextosrsupgrade.com",
    tags = {"progression", "bank", "alch", "gear", "upgrade", "planner", "ironman"}
)
public class NextUpgradePlugin extends Plugin
{
    private static final int COINS_ID = 995;
    private static final int PLATINUM_TOKEN_ID = 13204;
    private static final int NATURE_RUNE_ID = 561;

    private static final Map<Integer, String> MILESTONE_ITEM_MAP = new HashMap<>();
    static
    {
        MILESTONE_ITEM_MAP.put(4587, "d_scim");
        MILESTONE_ITEM_MAP.put(10828, "neitiznot");
        MILESTONE_ITEM_MAP.put(7462, "bgloves");
        MILESTONE_ITEM_MAP.put(12954, "ddef");
        MILESTONE_ITEM_MAP.put(10551, "torso");
        MILESTONE_ITEM_MAP.put(11840, "dboots");
        MILESTONE_ITEM_MAP.put(11865, "slayhelm");
        MILESTONE_ITEM_MAP.put(6570, "firecape");
        MILESTONE_ITEM_MAP.put(4151, "whip");
        MILESTONE_ITEM_MAP.put(22109, "assembler");
        MILESTONE_ITEM_MAP.put(12002, "occult");
        MILESTONE_ITEM_MAP.put(12924, "blowpipe");
        MILESTONE_ITEM_MAP.put(12926, "blowpipe");
        MILESTONE_ITEM_MAP.put(26219, "fang");
        MILESTONE_ITEM_MAP.put(25975, "lightbearer");
        MILESTONE_ITEM_MAP.put(19547, "anguish");
        MILESTONE_ITEM_MAP.put(11832, "bandos");
        MILESTONE_ITEM_MAP.put(25865, "bowfa");
        MILESTONE_ITEM_MAP.put(25867, "bowfa");
        MILESTONE_ITEM_MAP.put(22981, "ferocious");
        MILESTONE_ITEM_MAP.put(21295, "inferno");
        MILESTONE_ITEM_MAP.put(27277, "shadow");
        MILESTONE_ITEM_MAP.put(27275, "shadow");
        MILESTONE_ITEM_MAP.put(20997, "tbow");
    }

    @Inject private Client client;
    @Inject private ClientThread clientThread;
    @Inject private ClientToolbar clientToolbar;
    @Inject private ItemManager itemManager;

    private final Map<Integer, Integer> bankCounts = new HashMap<>();
    private final Set<Integer> allOwnedItemIds = new HashSet<>();
    private final Set<String> ownedMilestoneKeys = new HashSet<>();
    private long liquidGp = 0;

    private NextUpgradePanel panel;
    private NavigationButton navButton;

    @Override
    protected void startUp()
    {
        panel = new NextUpgradePanel(this::openWebPlanner);
        navButton = NavigationButton.builder()
            .tooltip("Next OSRS Upgrade")
            .priority(7)
            .panel(panel)
            .build();
        clientToolbar.addNavigation(navButton);
    }

    @Override
    protected void shutDown()
    {
        if (navButton != null)
        {
            clientToolbar.removeNavigation(navButton);
        }
        bankCounts.clear();
        allOwnedItemIds.clear();
        ownedMilestoneKeys.clear();
    }

    @Subscribe
    public void onItemContainerChanged(ItemContainerChanged event)
    {
        int id = event.getContainerId();
        ItemContainer container = event.getItemContainer();
        if (container == null)
        {
            return;
        }

        if (id == InventoryID.BANK.getId())
        {
            bankCounts.clear();
            for (Item item : container.getItems())
            {
                if (item.getId() > 0 && item.getQuantity() > 0)
                {
                    bankCounts.merge(item.getId(), item.getQuantity(), Integer::sum);
                    allOwnedItemIds.add(item.getId());
                }
            }
            analyzeBank();
        }
        else if (id == InventoryID.EQUIPMENT.getId() || id == InventoryID.INVENTORY.getId())
        {
            for (Item item : container.getItems())
            {
                if (item.getId() > 0 && item.getQuantity() > 0)
                {
                    allOwnedItemIds.add(item.getId());
                }
            }
            updateMilestoneKeys();
        }
    }

    private void updateMilestoneKeys()
    {
        ownedMilestoneKeys.clear();
        for (Integer itemId : allOwnedItemIds)
        {
            String key = MILESTONE_ITEM_MAP.get(itemId);
            if (key != null)
            {
                ownedMilestoneKeys.add(key);
            }
        }
    }

    private void analyzeBank()
    {
        updateMilestoneKeys();

        long coins = bankCounts.getOrDefault(COINS_ID, 0);
        long plat = bankCounts.getOrDefault(PLATINUM_TOKEN_ID, 0) * 1000L;
        liquidGp = coins + plat;

        int naturePrice = Math.max(80, itemManager.getItemPrice(NATURE_RUNE_ID));

        List<String> alchLines = new ArrayList<>();
        List<AlchCandidate> alchCandidates = new ArrayList<>();

        for (Map.Entry<Integer, Integer> entry : bankCounts.entrySet())
        {
            int itemId = entry.getKey();
            int qty = entry.getValue();
            ItemComposition comp = itemManager.getItemComposition(itemId);
            if (comp == null || !comp.isTradeable())
            {
                continue;
            }
            int ha = comp.getHaPrice();
            if (ha < 2500)
            {
                continue;
            }
            int ge = itemManager.getItemPrice(itemId);
            int netAlchDiff = (ha - naturePrice) - ge;
            if (ge > 0 && netAlchDiff > 0)
            {
                alchCandidates.add(new AlchCandidate(comp.getName(), qty, ha, (long) netAlchDiff * qty));
            }
        }

        alchCandidates.sort(Comparator.comparingLong((AlchCandidate c) -> c.totalBonusGp).reversed());
        for (int i = 0; i < Math.min(5, alchCandidates.size()); i++)
        {
            AlchCandidate c = alchCandidates.get(i);
            alchLines.add(String.format("%s x%d (Alch: %s, +%s vs GE)", c.name, c.qty, fmtGp(c.haPrice), fmtGp(c.totalBonusGp)));
        }

        List<String> sellLines = new ArrayList<>();
        if (allOwnedItemIds.contains(11832) && !ownedMilestoneKeys.contains("fang"))
        {
            sellLines.add("Sell Bandos Chestplate -> Buy Osmumten's Fang (+40% Boss DPS)");
        }
        if (allOwnedItemIds.contains(13239) && (!ownedMilestoneKeys.contains("fang") || !ownedMilestoneKeys.contains("bowfa")))
        {
            sellLines.add("Sell Primordial Boots -> Keep Dragon Boots, invest ~30M in weapon");
        }
        if (allOwnedItemIds.contains(13237) && !ownedMilestoneKeys.contains("bowfa"))
        {
            sellLines.add("Sell Pegasian Boots -> Very low DPS/GP, fund Bowfa or Anguish");
        }
        if (sellLines.isEmpty())
        {
            sellLines.add("No major low-ROI gear traps detected in your bank.");
        }

        String summary = String.format("Cash: %s | Milestones Owned: %d/24", fmtGp(liquidGp), ownedMilestoneKeys.size());
        SwingUtilities.invokeLater(() -> panel.updateAnalysis(summary, alchLines, sellLines));
    }

    public void openWebPlanner()
    {
        clientThread.invokeLater(() -> {
            if (client.getGameState() != GameState.LOGGED_IN || client.getLocalPlayer() == null)
            {
                LinkBrowser.browse("https://nextosrsupgrade.com/");
                return;
            }
            updateMilestoneKeys();
            String rsn = client.getLocalPlayer().getName();
            String ownedParam = String.join(",", ownedMilestoneKeys);
            long cashM = Math.max(0, Math.round(liquidGp / 1_000_000.0));
            String url = "https://nextosrsupgrade.com/?rsn="
                + URLEncoder.encode(rsn == null ? "" : rsn, StandardCharsets.UTF_8)
                + "&owned=" + URLEncoder.encode(ownedParam, StandardCharsets.UTF_8)
                + "&cash=" + cashM;
            LinkBrowser.browse(url);
            log.info("Opened Next OSRS Upgrade web planner with {} owned milestones.", ownedMilestoneKeys.size());
        });
    }

    private static String fmtGp(long n)
    {
        if (n >= 1_000_000_000L) return String.format("%.2fB", n / 1e9);
        if (n >= 1_000_000L) return String.format("%.1fM", n / 1e6);
        if (n >= 1_000L) return String.format("%.0fK", n / 1e3);
        return n + " GP";
    }

    private static class AlchCandidate
    {
        final String name;
        final int qty;
        final int haPrice;
        final long totalBonusGp;

        AlchCandidate(String name, int qty, int haPrice, long totalBonusGp)
        {
            this.name = name;
            this.qty = qty;
            this.haPrice = haPrice;
            this.totalBonusGp = totalBonusGp;
        }
    }
}
