package com.codeexecutiontimer.services;

import com.intellij.openapi.application.ApplicationManager;
import com.intellij.openapi.components.Service;
import com.intellij.openapi.progress.ProgressIndicator;
import com.intellij.openapi.progress.ProgressManager;
import com.intellij.openapi.progress.Task;
import com.intellij.openapi.project.Project;
import com.intellij.openapi.wm.ToolWindow;
import com.intellij.openapi.wm.ToolWindowManager;
import com.intellij.ui.content.Content;
import org.jetbrains.annotations.NotNull;

import java.io.*;
import java.net.HttpURLConnection;
import java.net.URI;
import java.nio.charset.StandardCharsets;

@Service
public final class CodeExecutionService {
    private final Project project;
    private static final String DEFAULT_SERVER_URL = "http://localhost:3001/run-code";
    
    private String getServerUrl() {
        // For now, use default URL. Can be made configurable later
        return DEFAULT_SERVER_URL;
    }

    public CodeExecutionService(Project project) {
        this.project = project;
    }

    public void executeCode(String language, String code) {
        ProgressManager.getInstance().run(new Task.Backgroundable(project, "Running Code", false) {
            @Override
            public void run(@NotNull ProgressIndicator indicator) {
                indicator.setText("Running " + language + " code and measuring time...");
                
                try {
                    ExecutionResult result = sendRequest(language, code);
                    ApplicationManager.getApplication().invokeLater(() -> displayResult(result));
                } catch (Exception e) {
                    ApplicationManager.getApplication().invokeLater(() -> {
                        ExecutionResult errorResult = new ExecutionResult();
                        errorResult.success = false;
                        errorResult.error = "Connection failed. Make sure the backend server is running on localhost:3001. Error: " + e.getMessage();
                        errorResult.executionTime = 0;
                        displayResult(errorResult);
                    });
                }
            }
        });
    }

    private ExecutionResult sendRequest(String language, String code) throws Exception {
        URI uri = URI.create(getServerUrl());
        HttpURLConnection conn = (HttpURLConnection) uri.toURL().openConnection();
        
        conn.setRequestMethod("POST");
        conn.setRequestProperty("Content-Type", "application/json");
        conn.setDoOutput(true);

        String jsonPayload = String.format("{\"language\":\"%s\",\"code\":%s}", 
                language, escapeJson(code));

        try (OutputStream os = conn.getOutputStream()) {
            os.write(jsonPayload.getBytes(StandardCharsets.UTF_8));
        }

        int responseCode = conn.getResponseCode();
        
        StringBuilder response = new StringBuilder();
        try (BufferedReader reader = new BufferedReader(new InputStreamReader(
                responseCode == 200 ? conn.getInputStream() : conn.getErrorStream()))) {
            String line;
            while ((line = reader.readLine()) != null) {
                response.append(line);
            }
        }

        return parseResponse(response.toString());
    }

    private String escapeJson(String input) {
        // Escape special characters for JSON string
        return "\"" + input.replace("\\", "\\\\")
                .replace("\"", "\\\"")
                .replace("\n", "\\n")
                .replace("\r", "\\r")
                .replace("\t", "\\t") + "\"";
    }

    private ExecutionResult parseResponse(String jsonResponse) {
        ExecutionResult result = new ExecutionResult();
        
        try {
            jsonResponse = jsonResponse.trim();
            if (jsonResponse.startsWith("{") && jsonResponse.endsWith("}")) {
                // Basic JSON parsing - check if execution was successful
                result.success = jsonResponse.contains("\"success\":true");
                result.output = extractJsonValue(jsonResponse, "output");
                result.error = extractJsonValue(jsonResponse, "error");
                
                // Parse execution time
                String timeStr = extractJsonValue(jsonResponse, "executionTime");
                result.executionTime = timeStr.isEmpty() ? 0 : Integer.parseInt(timeStr);
                
                result.suggestions = extractJsonArray(jsonResponse, "suggestions");
            } else {
                result.success = false;
                result.error = "Got invalid response from server";
            }
        } catch (Exception e) {
            result.success = false;
            result.error = "Could not understand server response: " + e.getMessage();
        }
        
        return result;
    }

    private String extractJsonValue(String json, String key) {
        String pattern = "\"" + key + "\":\"";
        int start = json.indexOf(pattern);
        if (start == -1) return "";
        
        start += pattern.length();
        int end = start;
        while (end < json.length() && json.charAt(end) != '"') {
            if (json.charAt(end) == '\\') end++;
            end++;
        }
        
        return json.substring(start, end).replace("\\n", "\n").replace("\\\"", "\"");
    }

    private String[] extractJsonArray(String json, String key) {
        String pattern = "\"" + key + "\":[";
        int start = json.indexOf(pattern);
        if (start == -1) return new String[0];
        
        start += pattern.length();
        int end = json.indexOf("]", start);
        if (end == -1) return new String[0];
        
        String arrayContent = json.substring(start, end);
        if (arrayContent.trim().isEmpty()) return new String[0];
        
        return arrayContent.split("\",\"");
    }

    private void displayResult(ExecutionResult result) {
        ToolWindow toolWindow = ToolWindowManager.getInstance(project).getToolWindow("Code Execution Timer");
        if (toolWindow != null) {
            toolWindow.show();
            Content content = toolWindow.getContentManager().getContent(0);
            if (content != null && content.getComponent() instanceof CodeExecutionPanel) {
                ((CodeExecutionPanel) content.getComponent()).displayResult(result);
            }
        }
    }

    public static class ExecutionResult {
        public boolean success;
        public String output = "";
        public String error = "";
        public int executionTime;
        public String[] suggestions = new String[0];
    }
}