package com.codeexecutiontimer.actions;

import com.codeexecutiontimer.services.CodeExecutionService;
import com.intellij.openapi.actionSystem.*;
import com.intellij.openapi.editor.Editor;
import com.intellij.openapi.project.Project;
import com.intellij.openapi.ui.Messages;
import com.intellij.psi.PsiFile;
import org.jetbrains.annotations.NotNull;

public class RunCodeAction extends AnAction {

    @Override
    public void actionPerformed(@NotNull AnActionEvent e) {
        Project project = e.getProject();
        Editor editor = e.getData(CommonDataKeys.EDITOR);
        PsiFile psiFile = e.getData(CommonDataKeys.PSI_FILE);

        if (project == null || editor == null || psiFile == null) {
            Messages.showErrorDialog("No active editor found", "Code Execution Timer");
            return;
        }

        String selectedText = editor.getSelectionModel().getSelectedText();
        String code = selectedText != null ? selectedText : editor.getDocument().getText();

        if (code.trim().isEmpty()) {
            Messages.showErrorDialog("No code to execute", "Code Execution Timer");
            return;
        }

        String language = getLanguageFromFile(psiFile);
        if (language == null) {
            Messages.showErrorDialog("Unsupported file type: " + psiFile.getFileType().getName(), "Code Execution Timer");
            return;
        }

        CodeExecutionService service = project.getService(CodeExecutionService.class);
        service.executeCode(language, code);
    }

    @Override
    public void update(@NotNull AnActionEvent e) {
        Editor editor = e.getData(CommonDataKeys.EDITOR);
        PsiFile psiFile = e.getData(CommonDataKeys.PSI_FILE);
        
        boolean enabled = editor != null && psiFile != null && getLanguageFromFile(psiFile) != null;
        e.getPresentation().setEnabled(enabled);
    }

    private String getLanguageFromFile(PsiFile psiFile) {
        String extension = psiFile.getVirtualFile().getExtension();
        if (extension == null) return null;

        switch (extension.toLowerCase()) {
            case "py":
                return "python";
            case "js":
            case "ts":
                return "javascript";
            case "java":
                return "java";
            case "cpp":
            case "cc":
            case "cxx":
            case "c":
                return "cpp";
            default:
                return null;
        }
    }
}