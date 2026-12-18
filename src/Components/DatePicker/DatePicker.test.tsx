import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import moment from 'moment';
import { Datepicker } from './DatePicker';

describe('Datepicker', () => {
  it('opens calendar, switches months/years and selects a day', () => {
    const onChange = jest.fn();
    const ruMonths = moment.localeData('ru').monthsShort();

    render(<Datepicker label="Date" value="2026-12-10 12:00:00" onChange={onChange} />);

    const input = screen.getByLabelText('Date');
    expect(input).toHaveValue('Dec 10');

    userEvent.click(input);
    expect(screen.getByText('Mon')).toBeInTheDocument();

    userEvent.click(screen.getByRole('button', { name: '2026' }));
    userEvent.click(screen.getByRole('button', { name: '2027' }));

    const decMonthLabel = moment('2027-12-01').locale('ru').format('MMMM');
    userEvent.click(screen.getByRole('button', { name: decMonthLabel }));
    userEvent.click(screen.getByRole('button', { name: ruMonths[4] }));
    userEvent.click(screen.getByRole('button', { name: '15' }));

    expect(onChange).toHaveBeenCalledWith(expect.stringMatching(/^2027-05-15/));
    expect(screen.queryByText('Mon')).not.toBeInTheDocument();
  });

  it('closes popup when clicking outside', () => {
    render(
      <div>
        <span>Outside</span>
        <Datepicker label="Date" value="" onChange={jest.fn()} />
      </div>,
    );

    userEvent.click(screen.getByLabelText('Date'));
    expect(screen.getByText('Mon')).toBeInTheDocument();

    userEvent.click(screen.getByText('Outside'));
    expect(screen.queryByText('Mon')).not.toBeInTheDocument();
  });
});
