// The SPT role was renamed from 高級物理治療師 to 復康服務經理 on 2026-11-15 (Hong Kong time).
// Cases created before the cut-off keep the old title; cases created on/after it (and new cases) use the new title.
export const SPT_TITLE_CUTOFF = new Date('2026-11-15T00:00:00+08:00');
export const SPT_TITLE_OLD = '高級物理治療師';
export const SPT_TITLE_NEW = '復康服務經理';

export const getSptTitle = (createdDate?: string | Date | null): string => {
    const date = createdDate ? new Date(createdDate) : new Date();
    if (isNaN(date.getTime())) return SPT_TITLE_NEW;
    return date < SPT_TITLE_CUTOFF ? SPT_TITLE_OLD : SPT_TITLE_NEW;
};
