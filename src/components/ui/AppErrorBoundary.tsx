import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useLedgerStore } from '../../store/useLedgerStore';
import { colors, layout, radius, shadows } from '../../theme/tokens';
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
      <View style={styles.screen}>
        <View style={[styles.card, shadows.card]}>
          <View style={styles.iconWrap}>
            <UiIcon name="alert" size={28} color={colors.danger} />
          </View>
          <Text style={styles.title}>页面遇到了一点小意外</Text>
          <Text style={styles.desc}>
            你的账单数据安全保存在本机，不会丢失。可以尝试重新加载，或先导出一份 JSON 备份。
          </Text>
          {this.state.errorMessage ? (
            <Text style={styles.detail} numberOfLines={3}>
              {this.state.errorMessage}
            </Text>
          ) : null}

          <Pressable onPress={this.handleRetry} style={styles.primaryBtn}>
            <Text style={styles.primaryBtnText}>重新加载</Text>
          </Pressable>

          <Pressable
            onPress={this.handleEmergencyExport}
            style={styles.secondaryBtn}>
            <UiIcon name="download" size={16} color={colors.ink} />
            <Text style={styles.secondaryBtnText}>导出紧急备份 (JSON)</Text>
          </Pressable>

          {this.state.exportStatus ? (
            <Text style={styles.statusText}>{this.state.exportStatus}</Text>
          ) : null}
        </View>
      </View>
    );
  }
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  card: {
    width: '100%',
    maxWidth: 340,
    backgroundColor: colors.card,
    borderRadius: radius.card,
    padding: 24,
    alignItems: 'center',
  },
  iconWrap: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.dangerBg,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.ink,
    marginBottom: 8,
  },
  desc: {
    fontSize: 13,
    lineHeight: 20,
    color: colors.ink2,
    textAlign: 'center',
    marginBottom: 12,
  },
  detail: {
    width: '100%',
    fontSize: 11,
    color: colors.ink3,
    backgroundColor: colors.fillSoft,
    borderRadius: radius.ctrl,
    paddingHorizontal: 10,
    paddingVertical: 8,
    marginBottom: 16,
  },
  primaryBtn: {
    width: '100%',
    height: layout.buttonHeight,
    borderRadius: radius.ctrl,
    backgroundColor: colors.coral,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  primaryBtnText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#ffffff',
  },
  secondaryBtn: {
    width: '100%',
    height: layout.buttonHeight,
    borderRadius: radius.ctrl,
    backgroundColor: colors.fill,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  secondaryBtnText: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.ink,
  },
  statusText: {
    marginTop: 12,
    fontSize: 12,
    color: colors.expense,
    textAlign: 'center',
  },
});
