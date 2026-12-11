package com.bookverse.controller;

import com.bookverse.service.ReportService;
import com.bookverse.util.AlertUtil;
import javafx.fxml.FXML;
import javafx.scene.chart.BarChart;
import javafx.scene.chart.XYChart;
import javafx.scene.control.Label;
import javafx.stage.FileChooser;

import java.io.File;
import java.io.IOException;
import java.sql.SQLException;
import java.util.Map;

/**
 * Controller for ReportsView.fxml rendering club analytics and CSV export.
 */
public class ReportsController {

    @FXML private Label summaryMetricsLabel;
    @FXML private BarChart<String, Number> genreDistributionChart;

    private final ReportService reportService = new ReportService();

    @FXML
    public void initialize() {
        loadReportData();
    }

    @FXML
    public void handleExportCsv() {
        FileChooser chooser = new FileChooser();
        chooser.setTitle("Export BookVerse Analytics Report");
        chooser.setInitialFileName("bookverse-report.csv");
        chooser.getExtensionFilters().add(new FileChooser.ExtensionFilter("CSV Files", "*.csv"));
        File file = chooser.showSaveDialog(summaryMetricsLabel.getScene().getWindow());
        if (file == null) return;

        try {
            reportService.exportClubReportCsv(file.toPath());
            AlertUtil.showInfo("Export Complete", "Report saved to " + file.getAbsolutePath());
        } catch (SQLException | IOException ex) {
            AlertUtil.showError("Export Failed", ex.getMessage());
        }
    }

    private void loadReportData() {
        try {
            ReportService.DashboardSummary s = reportService.getDashboardSummary();
            summaryMetricsLabel.setText(
                    "Members: " + s.totalMembers() + " (" + s.activeMembers() + " active)  ·  " +
                    "Catalogue: " + s.totalBooks() + " books  ·  " +
                    "Upcoming Meetings: " + s.upcomingMeetings() + "  ·  " +
                    "Discussions: " + s.totalDiscussions()
            );

            genreDistributionChart.getData().clear();
            XYChart.Series<String, Number> series = new XYChart.Series<>();
            series.setName("Catalogue Titles");
            for (Map.Entry<String, Integer> e : reportService.getBooksByGenre().entrySet()) {
                series.getData().add(new XYChart.Data<>(e.getKey(), e.getValue()));
            }
            genreDistributionChart.getData().add(series);
        } catch (SQLException ex) {
            AlertUtil.showError("Analytics Error", ex.getMessage());
        }
    }
}
