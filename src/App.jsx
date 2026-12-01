// 全メーカー対応ワンタップ同期＆ボール名/URL検索（タイムアウト安全対策済み）
  const handleAiSyncOrParse = async (syncMode = 'custom', label = 'AIが最新ボールを解析中...') => {
    if (syncMode === 'custom' && !aiInputText.trim()) return;
    setAiLoading(true);
    setAiLoadingLabel(label);
    setAiError('');

    try {
      const res = await fetch('/api/parse-ball', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: syncMode,
          inputText: aiInputText,
          existingNames: catalog.map((c) => c.name)
        })
      });

      const rawResponseText = await res.text();
      let data;
      try {
        data = JSON.parse(rawResponseText);
      } catch {
        throw new Error('サーバーの応答がタイムアウトしました。もう一度ボタンを押してください。');
      }

      if (!res.ok) {
        throw new Error(data.error || 'AI解析に失敗しました');
      }

      const extracted = data.balls || [];
      if (extracted.length === 0) {
        throw new Error('新しいボール情報が見つかりませんでした');
      }

      const normalize = (s) => (s || '').replace(/[\s・\-ー]/g, '').toLowerCase();
      const existingNames = new Set(catalog.map((c) => normalize(c.name)));

      const newItems = [];
      extracted.forEach((parsed, idx) => {
        if (!parsed.name) return;
        const normName = normalize(parsed.name);
        if (!existingNames.has(normName)) {
          existingNames.add(normName);
          newItems.push({
            id: `ai-${Date.now()}-${idx}`,
            name: parsed.name,
            brand: (parsed.brand || 'OTHER').toUpperCase(),
            type: parsed.type || '対称S',
            core: parsed.core || '-',
            cover: parsed.cover || '-',
            rgDiff: parsed.rgDiff || '',
            defaultFinish: parsed.defaultFinish || '箱出し',
            x: typeof parsed.x === 'number' ? parsed.x : 50,
            y: typeof parsed.y === 'number' ? parsed.y : 60,
            color: parsed.color || '#7c3aed'
          });
        }
      });

      if (newItems.length > 0) {
        setCatalog((prev) => [...newItems, ...prev]);
        setBrandFilter('ALL');
        setSearchQuery('');
        setSelectedCatalogId(newItems[0].id);
        setNewFinish(newItems[0].defaultFinish);
        setAddMode('catalog');
        setAiInputText('');
        showToast(`✨ 新たに ${newItems.length}球をカタログに追加しました！（合計 ${catalog.length + newItems.length}球）`);
      } else {
        setAddMode('catalog');
        showToast('該当のラインナップはすでに登録済みです！');
      }
    } catch (err) {
      setAiError(err.message);
    } finally {
      setAiLoading(false);
    }
  };