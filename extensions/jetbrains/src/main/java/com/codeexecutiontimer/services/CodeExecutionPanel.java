package com.codeexecutiontimer.services;

import javax.swing.*;
import java.awt.*;

public class CodeExecutionPanel extends JPanel {
    private JTextArea outputArea;
    private JLabel executionTimeLabel;
    private JPanel suggestionsPanel;

    public CodeExecutionPanel() {
        initializeComponents();
    }

    private void initializeComponents() {
        setLayout(new BorderLayout());

        JPanel headerPanel = new JPanel(new FlowLayout(FlowLayout.LEFT));
        headerPanel.add(new JLabel("Code Execution Results"));
        
        executionTimeLabel = new JLabel("Ready");
        executionTimeLabel.setForeground(Color.BLUE);
        headerPanel.add(Box.createHorizontalGlue());
        headerPanel.add(executionTimeLabel);

        outputArea = new JTextArea();
        outputArea.setEditable(false);
        outputArea.setFont(new Font(Font.MONOSPACED, Font.PLAIN, 12));
        outputArea.setText("code output will appear here...");
        outputArea.setBackground(Color.WHITE);

        JScrollPane scrollPane = new JScrollPane(outputArea);
        scrollPane.setPreferredSize(new Dimension(400, 200));

        suggestionsPanel = new JPanel();
        suggestionsPanel.setLayout(new BoxLayout(suggestionsPanel, BoxLayout.Y_AXIS));
        suggestionsPanel.setBorder(BorderFactory.createTitledBorder("💡 Suggestions"));
        suggestionsPanel.setVisible(false);

        add(headerPanel, BorderLayout.NORTH);
        add(scrollPane, BorderLayout.CENTER);
        add(suggestionsPanel, BorderLayout.SOUTH);
    }

    public void displayResult(CodeExecutionService.ExecutionResult result) {
        executionTimeLabel.setText(result.executionTime + "ms");
        executionTimeLabel.setForeground(result.success ? Color.BLUE : Color.RED);

        StringBuilder output = new StringBuilder();
        
        if (result.success) {
            output.append("✅ Execution successful\n\n");
            if (result.output != null && !result.output.isEmpty()) {
                output.append("Output:\n").append(result.output);
            } else {
                output.append("Code executed successfully with no output");
            }
        } else {
            output.append("❌ Execution failed\n\n");
            output.append("Error:\n").append(result.error != null ? result.error : "Unknown error");
            
            if (result.output != null && !result.output.isEmpty()) {
                output.append("\n\nOutput:\n").append(result.output);
            }
        }

        outputArea.setText(output.toString());
        outputArea.setCaretPosition(0);

        suggestionsPanel.removeAll();
        
        if (result.suggestions != null && result.suggestions.length > 0) {
            for (int i = 0; i < result.suggestions.length; i++) {
                String suggestion = result.suggestions[i].replace("\"", "").trim();
                if (!suggestion.isEmpty()) {
                    JLabel suggestionLabel = new JLabel("<html><body style='width: 350px'>"
                            + (i + 1) + ". " + suggestion + "</body></html>");
                    suggestionLabel.setBorder(BorderFactory.createEmptyBorder(5, 10, 5, 10));
                    suggestionsPanel.add(suggestionLabel);
                }
            }
            suggestionsPanel.setVisible(true);
        } else {
            suggestionsPanel.setVisible(false);
        }

        revalidate();
        repaint();
    }
}