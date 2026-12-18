package com.branthin.nextupgrade;

import java.awt.BorderLayout;
import java.awt.Color;
import javax.swing.BorderFactory;
import javax.swing.JButton;
import javax.swing.JLabel;
import javax.swing.JPanel;
import net.runelite.client.ui.PluginPanel;

public class NextUpgradePanel extends PluginPanel
{
    public NextUpgradePanel(Runnable onSyncClick)
    {
        setLayout(new BorderLayout(0, 10));
        setBorder(BorderFactory.createEmptyBorder(12, 12, 12, 12));

        JLabel title = new JLabel("<html><b>Next Best Upgrade</b><br><small>Open bank once, then click Copy JSON.</small></html>");
        title.setForeground(new Color(245, 197, 66));

        JButton btn = new JButton("Copy Planner JSON");
        btn.addActionListener(e -> onSyncClick.run());

        JPanel box = new JPanel(new BorderLayout(0, 10));
        box.add(title, BorderLayout.NORTH);
        box.add(btn, BorderLayout.CENTER);
        add(box, BorderLayout.NORTH);
    }
}
