import './TaskBoard.css';
import './TaskBoard.media.css';
import { useEffect, useRef, useState } from 'react';
import { Button, TaskCard, TaskCardProps } from '..';
import { TaskBoardTabs } from './TaskBoardTabs';

export type ColumnId = 'todo' | 'in_progress' | 'in_review' | 'done';

export interface BoardTask extends TaskCardProps {
  id: string;
  column: ColumnId;
}

export const COLUMNS: { id: ColumnId; title: string }[] = [
  { id: 'todo', title: 'To do' },
  { id: 'in_progress', title: 'In Progress' },
  { id: 'in_review', title: 'In Review' },
  { id: 'done', title: 'Done' },
];

export interface TaskBoardProps {
  columns: { id: ColumnId; title: string }[];
  tasks: BoardTask[];
  emptyText?: string;
  onAddColumnTask: (column: ColumnId) => void;
  onTaskClick?: (task: BoardTask) => void;
  resetScrollKey?: string;
}

export const TaskBoard = ({
  columns,
  tasks,
  emptyText = 'No tasks yet',
  onAddColumnTask,
  onTaskClick,
  resetScrollKey,
}: TaskBoardProps) => {
  const [activeColumn, setActiveColumn] = useState<ColumnId>(columns[0]?.id ?? 'todo');
  const columnListRefs = useRef<Record<string, HTMLDivElement | null>>({});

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
      <TaskBoardTabs tabs={tabs} activeColumn={activeColumn} onSelectColumn={setActiveColumn} />

      <div className="task-board">
        {columnsWithTasks.map((col) => {
          const isHiddenOnMobile = col.id !== activeColumn;

          return (
            <section
              key={col.id}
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
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled
                    className="board-column-circle-btn"
                    title="Column options"
                  >
                    &middot;&middot;&middot;
                  </Button>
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
                      attachmentsCount={task.attachmentsCount}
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
      </div>
    </div>
  );
};
