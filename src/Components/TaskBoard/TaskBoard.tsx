import './TaskBoard.css';
import './TaskBoard.media.css';
import { useEffect, useRef, useState } from 'react';
import { Button, TaskCard, TaskCardProps } from '..';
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
  const [openMenuColumnId, setOpenMenuColumnId] = useState<ColumnId | null>(null);
  const columnListRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const menuRef = useRef<HTMLDivElement | null>(null);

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

  useEffect(() => {
    if (!openMenuColumnId) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setOpenMenuColumnId(null);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [openMenuColumnId]);

  const columnsWithTasks = columns.map((col) => ({
    ...col,
    items: tasks.filter((t) => t.column === col.id),
  }));

  const tabs = columnsWithTasks.map((col) => ({
    id: col.id,
    title: col.title,
    count: col.items.length,
  }));

  const hasColumnActions = Boolean(onEditColumn || onDeleteColumn);

  return (
    <div className="task-board-wrapper">
      <TaskBoardTabs tabs={tabs} activeColumn={activeColumn} onSelectColumn={setSelectedColumn} />

      <div className="task-board">
        {columnsWithTasks.map((col) => {
          const isHiddenOnMobile = col.id !== activeColumn;
          const isMenuOpen = openMenuColumnId === col.id;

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

                  <div className="board-column-menu-wrap" ref={isMenuOpen ? menuRef : undefined}>
                    <Button
                      variant="secondary"
                      size="sm"
                      disabled={!hasColumnActions}
                      className="board-column-circle-btn"
                      title="Column options"
                      onClick={() =>
                        setOpenMenuColumnId((prev) => (prev === col.id ? null : col.id))
                      }
                    >
                      &middot;&middot;&middot;
                    </Button>

                    {isMenuOpen && hasColumnActions && (
                      <div className="board-column-dropdown">
                        {onEditColumn && (
                          <Button
                            variant="secondary"
                            size="sm"
                            fullWidth
                            onClick={() => {
                              setOpenMenuColumnId(null);
                              onEditColumn(col);
                            }}
                          >
                            Edit
                          </Button>
                        )}
                        {onDeleteColumn && (
                          <Button
                            variant="danger"
                            size="sm"
                            fullWidth
                            onClick={() => {
                              setOpenMenuColumnId(null);
                              onDeleteColumn(col);
                            }}
                          >
                            Delete
                          </Button>
                        )}
                      </div>
                    )}
                  </div>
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
