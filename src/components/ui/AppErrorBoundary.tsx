import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { useLedgerStore } from '../../store/useLedgerStore';
import { colors, shadows } from '../../theme/tokens';
import { exportBackupJson } from '../../utils/exportData';
import { UiIcon } from '../icons/UiIcon';

interface AppErrorBoundaryProps {
  children: React.ReactNode;
}

interface AppErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
  exportStatus: string | null;
}

/**
 * 顶层错误边界：捕获未处理渲染异常，避免白屏闪退，并提供重试与紧急备份导出。
 */
export class AppErrorBoundary extends React.Component<
  AppErrorBoundaryProps,
  AppErrorBoundaryState
> {
  state: AppErrorBoundaryState = {
    hasError: false,
    errorMessage: '',
    exportStatus: null,
  };

  static getDerivedStateFromError(error: Error): Partial<AppErrorBoundaryState> {
    return {
      hasError: true,
      errorMessage: error?.message || '未知渲染错误',
    };
  }

  private handleRetry = () => {
    this.setState({
      hasError: false,
      errorMessage: '',
      exportStatus: null,
    });
  };

  private handleEmergencyExport = async () => {
    try {
      const state = useLedgerStore.getState();
      await exportBackupJson({
        records: state.records,
        budgets: state.budgets,
        privacy: state.privacy,
        customCategories: state.customCategories,
      });
      this.setState({
        exportStatus: `已导出 ${state.records.length} 笔账单的紧急备份`,
      });
    } catch {
      this.setState({
        exportStatus: '紧急导出失败，你的本地数据依然安全保留在设备上',
      });
    }
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <View className="flex-1 bg-bg items-center justify-center p-6">
        <View
          className="w-full max-w-[340px] bg-card rounded-card p-6 items-center"
          style={shadows.card}>
          <View className="w-14 h-14 rounded-full bg-danger-bg items-center justify-center mb-[14px]">
            <UiIcon name="alert" size={28} color={colors.danger} />
          </View>
          <Text className="text-[18px] font-bold text-ink mb-s2">
            页面遇到了一点小意外
          </Text>
          <Text className="text-[13px] leading-[20px] text-ink-2 text-center mb-s3">
            你的账单数据安全保存在本机，不会丢失。可以尝试重新加载，或先导出一份 JSON 备份。
          </Text>
          {this.state.errorMessage ? (
            <Text
              className="w-full text-[11px] text-ink-3 bg-fill-soft rounded-ctrl px-[10px] py-s2 mb-s4"
              numberOfLines={3}>
              {this.state.errorMessage}
            </Text>
          ) : null}

          <Pressable
            onPress={this.handleRetry}
            className="w-full h-btn rounded-ctrl bg-coral items-center justify-center mb-[10px]">
            <Text className="text-[14px] font-semibold text-white">重新加载</Text>
          </Pressable>

          <Pressable
            onPress={this.handleEmergencyExport}
            className="w-full h-btn rounded-ctrl bg-fill flex-row items-center justify-center gap-[6px]">
            <UiIcon name="download" size={16} color={colors.ink} />
            <Text className="text-[14px] font-medium text-ink">
              导出紧急备份 (JSON)
            </Text>
          </Pressable>

          {this.state.exportStatus ? (
            <Text className="mt-s3 text-sub text-expense text-center">
              {this.state.exportStatus}
            </Text>
          ) : null}
        </View>
      </View>
    );
  }
}
