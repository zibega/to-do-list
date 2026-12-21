import './TaskBoard.css';
import './TaskBoard.media.css';
import { useEffect, useRef, useState } from 'react';
import { TaskCard, TaskCardProps } from '../TaskCard';
import { Button } from '../Button';
import { Dropdown, DropdownItem} from '../Dropdown';
import { TaskBoardTabs } from './TaskBoardTabs';

export type ColumnId = string;

export interface BoardColumn {
  id: ColumnId;
  title: string;
}

export interface BoardTask extends TaskCardProps {
  id: string;
  column: ColumnId;
}

export interface TaskBoardProps {
  columns: BoardColumn[];
  tasks: BoardTask[];
  emptyText?: string;
  onAddColumnTask: (column: ColumnId) => void;
  onAddColumn?: () => void;
  onEditColumn?: (column: BoardColumn) => void;
  onDeleteColumn?: (column: BoardColumn) => void;
  onTaskClick?: (task: BoardTask) => void;
  resetScrollKey?: string;
}

export const TaskBoard = ({
  columns,
  tasks,
  emptyText = 'No tasks yet',
  onAddColumnTask,
  onAddColumn,
  onEditColumn,
  onDeleteColumn,
  onTaskClick,
  resetScrollKey,
}: TaskBoardProps) => {
  const [selectedColumn, setSelectedColumn] = useState<ColumnId>('');
  const columnListRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const activeColumn = columns.some((col) => col.id === selectedColumn)
    ? selectedColumn
    : (columns[0]?.id ?? '');

  useEffect(() => {
    Object.values(columnListRefs.current).forEach((listEl) => {
      if (listEl) {
        listEl.scrollTop = 0;
      }
    });
  }, [resetScrollKey]);

  const columnsWithTasks = columns.map((col) => ({
    ...col,
    items: tasks.filter((t) => t.column === col.id),
  }));

  const tabs = columnsWithTasks.map((col) => ({
    id: col.id,
    title: col.title,
    count: col.items.length,
  }));

  return (
    <div className="task-board-wrapper">
      <TaskBoardTabs tabs={tabs} activeColumn={activeColumn} onSelectColumn={setSelectedColumn} />

      <div className="task-board">
        {columnsWithTasks.map((col) => {
          const isHiddenOnMobile = col.id !== activeColumn;

          const columnMenuItems: DropdownItem[] = [
            ...(onEditColumn ? [{ label: 'Edit', onClick: () => onEditColumn(col) }] : []),
            ...(onDeleteColumn
              ? [
                  {
                    label: 'Delete',
                    variant: 'danger' as const,
                    onClick: () => onDeleteColumn(col),
                  },
                ]
              : []),
          ];

          return (
            <section
              key={col.id}
              aria-label={col.title}
              className={`board-column ${isHiddenOnMobile ? 'board-column--mobile-hidden' : ''}`}
            >
              <div className="board-column-header">
                <div className="board-column-title-wrap">
                  <h2 className="board-column-title">{col.title}</h2>
                  <span className="board-column-count">{col.items.length}</span>
                </div>

                <div className="board-column-controls">
                  <Button
                    variant="secondary"
                    size="sm"
                    className="board-column-circle-btn"
                    onClick={() => onAddColumnTask(col.id)}
                    title={`Add to ${col.title}`}
                  >
                    +
                  </Button>

                  <Dropdown
                    trigger={<>&middot;&middot;&middot;</>}
                    items={columnMenuItems}
                    triggerTitle="Column options"
                    triggerClassName="board-column-circle-btn"
                    triggerVariant="secondary"
                    triggerSize="sm"
                    disabled={columnMenuItems.length === 0}
                  />
                </div>
              </div>

              <div
                className="board-column-tasks"
                ref={(el) => {
                  columnListRefs.current[col.id] = el;
                }}
              >
                {col.items.length > 0 ? (
                  col.items.map((task) => (
                    <TaskCard
                      key={task.id}
                      title={task.title}
                      description={task.description}
                      date={task.date}
                      tag={task.tag}
                      status={task.status}
                      avatars={task.avatars}
                      onClick={onTaskClick ? () => onTaskClick(task) : undefined}
                    />
                  ))
                ) : (
                  <p className="board-column-empty">{emptyText}</p>
                )}
              </div>
            </section>
          );
        })}

        {onAddColumn && (
          <Button variant="secondary" className="board-add-column-btn" onClick={onAddColumn}>
            + Add column
          </Button>
        )}
      </div>
    </div>
  );
};
