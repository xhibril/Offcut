package com.xhibril.snipr.dto.account;

import java.util.List;

public class ExportData {


    public record ExportedAccount(String username, String email) {}
    public record ExportedFile(String name, String title, String body, List<String> tags, Boolean pinned) {
    }


    public record ExportedFolder(String name, Boolean pinned, List<ExportedFile> files, List<ExportedFolder> folders) {}
    public record ExportedData(ExportedAccount accountData, List<ExportedFolder> folders, List<ExportedFile> files) {}

}
