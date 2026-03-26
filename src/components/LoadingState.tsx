import { Spin, Result, Button, Typography } from "antd";
import { LoadingOutlined } from "@ant-design/icons";

interface LoadingStateProps {
  message?: string;
}

export function LoadingState({ message = "Resolving API resources..." }: LoadingStateProps) {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: "80px 20px", gap: 16 }}>
      <Spin indicator={<LoadingOutlined style={{ fontSize: 32 }} spin />} />
      <Typography.Text type="secondary" style={{ fontSize: 15 }}>
        {message}
      </Typography.Text>
    </div>
  );
}

interface ErrorStateProps {
  error: string;
  onRetry?: () => void;
}

export function ErrorState({ error, onRetry }: ErrorStateProps) {
  return (
    <Result
      status="error"
      title="Ошибка загрузки"
      subTitle={error}
      extra={
        onRetry && (
          <Button type="primary" onClick={onRetry}>
            Повторить
          </Button>
        )
      }
    />
  );
}
