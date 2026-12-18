package com.branthin.nextupgrade;

import com.google.gson.Gson;
import java.awt.Toolkit;
import java.awt.datatransfer.StringSelection;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import javax.inject.Inject;
import lombok.extern.slf4j.Slf4j;
import net.runelite.api.Client;
import net.runelite.api.GameState;
import net.runelite.api.InventoryID;
import net.runelite.api.Item;
import net.runelite.api.ItemContainer;
import net.runelite.api.Skill;
import net.runelite.api.Varbits;
import net.runelite.api.events.ItemContainerChanged;
import net.runelite.client.callback.ClientThread;
import net.runelite.client.eventbus.Subscribe;
import net.runelite.client.plugins.Plugin;
import net.runelite.client.plugins.PluginDescriptor;
import net.runelite.client.ui.ClientToolbar;
import net.runelite.client.ui.NavigationButton;

/**
 * 100% RuneLite Plugin Hub compliant read-only progression snapshot exporter.
 * Reads player skills + bank/equipment item IDs and copies a compact JSON snapshot
 * to clipboard for the OSRS Next Best Upgrade web planner.
 */
@Slf4j
@PluginDescriptor(
    name = "Next Best Upgrade",
    description = "Exports your skills and owned gear IDs to the Next Best Upgrade progression planner",
    tags = {"progression", "ironman", "gear", "upgrade", "planner"}
)
public class NextUpgradePlugin extends Plugin
{
    @Inject private Client client;
    @Inject private ClientThread clientThread;
    @Inject private ClientToolbar clientToolbar;
    @Inject private Gson gson;

    private final Set<Integer> cachedOwnedIds = new HashSet<>();
    private NavigationButton navButton;

    @Override
    protected void startUp()
    {
        NextUpgradePanel panel = new NextUpgradePanel(this::exportSnapshotToClipboard);
        navButton = NavigationButton.builder()
            .tooltip("Next Best Upgrade")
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
        cachedOwnedIds.clear();
    }

    @Subscribe
    public void onItemContainerChanged(ItemContainerChanged event)
    {
        int id = event.getContainerId();
        if (id == InventoryID.BANK.getId() || id == InventoryID.EQUIPMENT.getId() || id == InventoryID.INVENTORY.getId())
        {
            ItemContainer container = event.getItemContainer();
            if (container != null)
            {
                for (Item item : container.getItems())
                {
                    if (item.getId() > 0 && item.getQuantity() > 0)
                    {
                        cachedOwnedIds.add(item.getId());
                    }
                }
            }
        }
    }

    public void exportSnapshotToClipboard()
    {
        clientThread.invokeLater(() -> {
            if (client.getGameState() != GameState.LOGGED_IN)
            {
                return;
            }
            Map<String, Integer> skills = new HashMap<>();
            for (Skill s : Skill.values())
            {
                if (s != Skill.OVERALL)
                {
                    skills.put(s.getName(), client.getRealSkillLevel(s));
                }
            }
            int accountType = client.getVarbitValue(Varbits.ACCOUNT_TYPE);
            String mode = (accountType > 0) ? "ironman" : "main";

            Map<String, Object> payload = new HashMap<>();
            payload.put("mode", mode);
            payload.put("skills", skills);
            payload.put("ownedIds", new ArrayList<>(cachedOwnedIds));

            String json = gson.toJson(payload);
            Toolkit.getDefaultToolkit().getSystemClipboard().setContents(new StringSelection(json), null);
            log.info("Copied Next Best Upgrade snapshot ({} owned items) to clipboard.", cachedOwnedIds.size());
        });
    }
}
