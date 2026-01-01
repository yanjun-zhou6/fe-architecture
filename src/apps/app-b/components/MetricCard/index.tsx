import { ArrowDownOutlined, ArrowUpOutlined } from '@ant-design/icons';
import { Card, Statistic } from 'antd';

interface MetricCardProps {
  title: string;
  value: number;
  precision?: number;
  suffix?: string;
  prefix?: string;
  trend?: 'up' | 'down' | 'neutral';
}

export function MetricCard({
  title,
  value,
  precision = 0,
  suffix,
  prefix,
  trend = 'neutral',
}: MetricCardProps) {
  const getTrendIcon = () => {
    switch (trend) {
      case 'up':
        return <ArrowUpOutlined />;
      case 'down':
        return <ArrowDownOutlined />;
      default:
        return undefined;
    }
  };

  const getTrendColor = () => {
    switch (trend) {
      case 'up':
        return '#3f8600';
      case 'down':
        return '#cf1322';
      default:
        return undefined;
    }
  };

  return (
    <Card>
      <Statistic
        title={title}
        value={value}
        precision={precision}
        valueStyle={{ color: getTrendColor() }}
        prefix={prefix || getTrendIcon()}
        suffix={suffix}
      />
    </Card>
  );
}
