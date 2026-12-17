import React, { useCallback, useRef, useState } from 'react';
import { Keyboard } from 'react-native';
import { useLedgerStore } from '../../store/useLedgerStore';
import { useUiStore } from '../../store/useUiStore';
import type { CategoryMeta } from '../../theme/tokens';
import type { RecordType } from '../../types/ledger';
import { BaseSheet } from './BaseSheet';
import { AddCategorySheet } from './record/AddCategorySheet';
import { ManageCategorySheet } from './record/ManageCategorySheet';
import { RecordSheetBody } from './record/RecordSheetBody';

export function RecordSheet() {
  const open = useUiStore(s => s.recordSheet.open);
  const closeRecordSheet = useUiStore(s => s.closeRecordSheet);

  const [isNoteFocused, setIsNoteFocused] = useState(false);
  const [subSheetType, setSubSheetType] = useState<RecordType>('expense');
  const [addCatOpen, setAddCatOpen] = useState(false);
  const [editingCat, setEditingCat] = useState<CategoryMeta | null>(null);
  const [managingCatKey, setManagingCatKey] = useState<string | null>(null);

  const selectCatRef = useRef<((key: string) => void) | null>(null);
  const selectedCatRef = useRef<string>('');

  // 仅当管理分类弹窗开启时订阅实时分类元数据
  const liveManagingCat = useLedgerStore(s =>
    managingCatKey
      ? (s.customCategories[subSheetType] ?? []).find(
          c => c.key === managingCatKey,
        ) ?? null
      : null,
  );

  const handleOpenAddCat = useCallback((type: RecordType) => {
    setSubSheetType(type);
    setEditingCat(null);
    setAddCatOpen(true);
  }, []);

  const handleLongPressCustomCat = useCallback(
    (type: RecordType, target: CategoryMeta) => {
      setSubSheetType(type);
      setManagingCatKey(target.key);
    },
    [],
  );

  const handleCloseAddCat = useCallback(() => {
    setAddCatOpen(false);
    setEditingCat(null);
  }, []);

  const handleCategoryCreated = useCallback((created: CategoryMeta) => {
    setAddCatOpen(false);
    setEditingCat(null);
    selectCatRef.current?.(created.key);
  }, []);

  const handleCategoryUpdated = useCallback(() => {
    setAddCatOpen(false);
    setEditingCat(null);
  }, []);

  const handleEditFromManage = useCallback((target: CategoryMeta) => {
    setManagingCatKey(null);
    setEditingCat(target);
    setAddCatOpen(true);
  }, []);

  const handleDeletedFromManage = useCallback(
    (deletedKey: string, fallbackKey: string) => {
      setManagingCatKey(null);
      if (selectedCatRef.current === deletedKey) {
        selectCatRef.current?.(fallbackKey);
      }
    },
    [],
  );

  const handleCloseManage = useCallback(() => {
    setManagingCatKey(null);
  }, []);

  const handleCloseAll = useCallback(() => {
    Keyboard.dismiss();
    setIsNoteFocused(false);
    setAddCatOpen(false);
    setEditingCat(null);
    setManagingCatKey(null);
    closeRecordSheet();
  }, [closeRecordSheet]);

  return (
    <>
      <BaseSheet
        visible={open}
        onClose={handleCloseAll}
        avoidKeyboard={isNoteFocused}
        maxHeightPct={0.96}>
        <RecordSheetBody
          onCloseAll={handleCloseAll}
          onNoteFocusChange={setIsNoteFocused}
          onOpenAddCat={handleOpenAddCat}
          onLongPressCustomCat={handleLongPressCustomCat}
          selectCatRef={selectCatRef}
          selectedCatRef={selectedCatRef}
        />
      </BaseSheet>

      <AddCategorySheet
        visible={open && addCatOpen}
        type={subSheetType}
        editingCategory={editingCat}
        onClose={handleCloseAddCat}
        onCreated={handleCategoryCreated}
        onUpdated={handleCategoryUpdated}
      />

      <ManageCategorySheet
        visible={open && liveManagingCat !== null}
        type={subSheetType}
        target={liveManagingCat}
        onClose={handleCloseManage}
        onEdit={handleEditFromManage}
        onDeleted={handleDeletedFromManage}
      />
    </>
  );
}
