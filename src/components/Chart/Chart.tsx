import * as React from 'react';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    LineElement,
    PointElement,
    ArcElement,
    Title,
    SubTitle,
    Tooltip,
    Legend,
    Plugin
} from 'chart.js';
import { Bar, Line, Pie } from 'react-chartjs-2';

/*
 * Drop-in replacement for the `Chart` component of `react-google-charts`.
 *
 * react-google-charts loads https://www.gstatic.com/charts/loader.js at runtime,
 * which SharePoint Online's Content Security Policy blocks. This component takes
 * the same props (chartType, data in Google's array-of-rows format, options,
 * width, height, loader) and draws with chart.js, which is bundled with the web part.
 *
 * Supported chartType values: "Bar", "ColumnChart", "Line", "PieChart".
 * Supported options: chart.title / chart.subtitle, bars: "horizontal",
 * legend.position ("labeled" | "bottom" | "right" | "top" | "left").
 */

ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    LineElement,
    PointElement,
    ArcElement,
    Title,
    SubTitle,
    Tooltip,
    Legend
);

// Google Charts' default palette, so colours stay as users know them.
const COLORS = [
    "#3366CC", "#DC3912", "#FF9900", "#109618", "#990099",
    "#3B3EAC", "#0099C6", "#DD4477", "#66AA00", "#B82E2E",
    "#316395", "#994499", "#22AA99", "#AAAA11", "#6633CC",
    "#E67300", "#8B0707", "#329262", "#5574A6", "#3B3EAC"
];

const color = (i: number): string => COLORS[i % COLORS.length];

const toNumber = (value: any): number => {
    const n = Number(value);
    return isNaN(n) ? 0 : n;
};

const toCssSize = (value: any, fallback: string): string => {
    if (value === undefined || value === null || value === '' || value === 'auto') return fallback;
    if (typeof value === 'number') return `${value}px`;
    return String(value);
};

// Writes each slice's percentage on the pie, as Google's PieChart does.
const piePercentLabels: Plugin<'pie'> = {
    id: 'piePercentLabels',
    afterDatasetsDraw(chart) {
        const meta = chart.getDatasetMeta(0);
        const values = (chart.data.datasets[0]?.data || []) as number[];
        const total = values.reduce((sum, v) => sum + toNumber(v), 0);
        if (!meta || total <= 0) return;
        const ctx = chart.ctx;
        ctx.save();
        ctx.fillStyle = '#ffffff';
        ctx.font = '11px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        meta.data.forEach((arc: any, i: number) => {
            const value = toNumber(values[i]);
            const percent = (value / total) * 100;
            if (percent < 3) return; // too small to fit a label
            const pos = arc.tooltipPosition();
            ctx.fillText(`${percent.toFixed(1)}%`, pos.x, pos.y);
        });
        ctx.restore();
    }
};

interface IChartProps {
    chartType: string;
    data?: any[][];
    options?: any;
    width?: string | number;
    height?: string | number;
    loader?: React.ReactNode;
}

const Chart: React.FC<IChartProps> = ({ chartType, data, options, width, height }) => {
    const rows: any[][] = Array.isArray(data) ? data : [];
    const header: any[] = rows.length > 0 ? rows[0] : [];
    const body: any[][] = rows.slice(1);
    const labels = body.map((row) => String(row[0]));

    const googleOptions = options || {};
    const titleText: string = googleOptions.chart && googleOptions.chart.title;
    const subtitleText: string = googleOptions.chart && googleOptions.chart.subtitle;

    const plugins: any = {
        title: { display: !!titleText, text: titleText, align: 'start' },
        subtitle: { display: !!subtitleText, text: subtitleText, align: 'start', padding: { bottom: 10 } },
        legend: { position: 'right' }
    };

    const containerStyle: React.CSSProperties = {
        position: 'relative',
        width: toCssSize(width, '100%'),
        height: toCssSize(height, '400px')
    };

    let chart: React.ReactNode;

    if (chartType === 'PieChart') {
        const legendPosition = googleOptions.legend && googleOptions.legend.position;
        plugins.legend = {
            position: legendPosition === 'bottom' || legendPosition === 'top' || legendPosition === 'left' ? legendPosition : 'right'
        };
        plugins.tooltip = {
            callbacks: {
                label: (item: any) => {
                    const values = (item.dataset.data || []) as number[];
                    const total = values.reduce((sum, v) => sum + toNumber(v), 0);
                    const value = toNumber(item.raw);
                    const percent = total > 0 ? ((value / total) * 100).toFixed(1) : '0.0';
                    return `${item.label}: ${value} (${percent}%)`;
                }
            }
        };
        chart = (
            <Pie
                data={{
                    labels,
                    datasets: [{
                        label: header[1] !== undefined ? String(header[1]) : '',
                        data: body.map((row) => toNumber(row[1])),
                        backgroundColor: body.map((_, i) => color(i)),
                        borderColor: '#ffffff',
                        borderWidth: 1
                    }]
                }}
                options={{ responsive: true, maintainAspectRatio: false, plugins }}
                plugins={[piePercentLabels]}
            />
        );
    } else {
        const datasets = header.slice(1).map((name, i) => ({
            label: String(name),
            data: body.map((row) => toNumber(row[i + 1])),
            backgroundColor: color(i),
            borderColor: color(i),
            borderWidth: chartType === 'Line' ? 2 : 0,
            pointRadius: 3,
            tension: 0
        }));
        const horizontal = chartType !== 'Line' && googleOptions.bars === 'horizontal';
        const valueAxis = { beginAtZero: true, ticks: { precision: 0 } };
        const chartOptions: any = {
            responsive: true,
            maintainAspectRatio: false,
            indexAxis: horizontal ? 'y' : 'x',
            plugins,
            scales: horizontal ? { x: valueAxis } : { y: valueAxis }
        };

        chart = chartType === 'Line'
            ? <Line data={{ labels, datasets }} options={chartOptions} />
            : <Bar data={{ labels, datasets }} options={chartOptions} />;
    }

    return <div style={containerStyle}>{chart}</div>;
};

export default Chart;
