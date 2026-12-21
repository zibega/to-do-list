import { Button } from '../Button';
import type { ColumnId } from './TaskBoard';

export interface TaskBoardTab {
  id: ColumnId;
  title: string;
  count: number;
}

interface TaskBoardTabsProps {
  tabs: TaskBoardTab[];
  activeColumn: ColumnId;
  onSelectColumn: (column: ColumnId) => void;
}

export const TaskBoardTabs = ({ tabs, activeColumn, onSelectColumn }: TaskBoardTabsProps) => {
  return (
    <div className="task-board-tabs" role="tablist">
      {tabs.map((tab) => (
        <Button
          key={tab.id}
          role="tab"
          aria-selected={activeColumn === tab.id}
          variant={activeColumn === tab.id ? 'primary' : 'secondary'}
          size="sm"
          className="task-board-tab-btn"
          onClick={() => onSelectColumn(tab.id)}
        >
          {tab.title} ({tab.count})
        </Button>
      ))}
    </div>
  );
};
