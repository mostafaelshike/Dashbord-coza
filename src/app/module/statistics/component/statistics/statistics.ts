import { Component, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { 
  ChartComponent, 
  ApexAxisChartSeries, 
  ApexChart, 
  ApexXAxis, 
  ApexDataLabels, 
  ApexStroke, 
  ApexYAxis, 
  ApexGrid, 
  ApexTooltip, 
  ApexLegend, 
  ApexPlotOptions,
  NgApexchartsModule 
} from 'ng-apexcharts';

export type ChartOptions = {
  series: ApexAxisChartSeries | any[];
  chart: ApexChart;
  xaxis: ApexXAxis;
  yaxis: ApexYAxis | ApexYAxis[];
  stroke: ApexStroke;
  dataLabels: ApexDataLabels;
  grid: ApexGrid;
  tooltip: ApexTooltip;
  legend: ApexLegend;
  plotOptions: ApexPlotOptions;
  colors: string[];
  labels: string[];
};

@Component({
  selector: 'app-statistics',
  standalone: false, // استناداً لملف الـ Module الخاص بك
  templateUrl: './statistics.html',
  styleUrl: './statistics.css',
})
export class Statistics {
  @ViewChild("chart") chart!: ChartComponent;
  public salesAnalyticsOptions: Partial<ChartOptions>;
  public categoriesPerformanceOptions: Partial<ChartOptions>;

  constructor() {
    // 1. مخطط تحليلات المبيعات الشهرية
    this.salesAnalyticsOptions = {
      series: [
        {
          name: "مبيعات الشهر الحالي (ر.س)",
          data: [12000, 19000, 15000, 22000, 30000, 28000, 42000, 38000, 48250]
        }
      ],
      chart: {
        height: 350,
        type: "bar",
        toolbar: { show: false },
        fontFamily: 'inherit'
      },
      colors: ["#e9a834"],
      plotOptions: {
        bar: {
          borderRadius: 8,
          columnWidth: "50%"
        }
      },
      dataLabels: { enabled: false },
      xaxis: {
        categories: ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر"]
      },
      grid: { borderColor: "#f1f5f9", strokeDashArray: 4 }
    };

    // 2. مخطط تفاعلي لتوزيع الأرباح
    this.categoriesPerformanceOptions = {
      series: [45, 30, 25],
      chart: {
        type: "pie",
        height: 300
      },
      labels: ["العطور والبخور", "المكياج والتجميل", "العناية الشخصية"],
      colors: ["#e9a834", "#1e293b", "#94a3b8"],
      legend: { position: "bottom" },
      dataLabels: { enabled: true }
    };
  }
}