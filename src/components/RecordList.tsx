import React from 'react';
import { Bill } from '@/types';
import { Edit2, Trash2, ArrowUpRight, ArrowDownRight } from 'lucide-react';

interface RecordListProps {
  bills: Bill[];
  onEdit: (bill: Bill) => void;
  onDelete: (id: number) => void;
}

export const RecordList: React.FC<RecordListProps> = ({ bills, onEdit, onDelete }) => {
  if (bills.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">暂无记录</p>
        <p className="text-gray-400 text-sm mt-1">点击上方按钮添加第一条记录</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {bills.map((bill) => (
        <div
          key={bill.id}
          className="bg-white rounded-lg shadow-sm p-4 flex items-center justify-between hover:shadow-md transition-shadow"
        >
          <div className="flex items-center gap-3">
            <div
              className={`p-2 rounded-full ${
                bill.type === 'income' ? 'bg-green-100' : 'bg-red-100'
              }`}
            >
              {bill.type === 'income' ? (
                <ArrowUpRight size={20} className="text-green-500" />
              ) : (
                <ArrowDownRight size={20} className="text-red-500" />
              )}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-medium text-gray-800">{bill.category}</span>
                <span
                  className={`text-xs px-2 py-0.5 rounded-full ${
                    bill.type === 'income'
                      ? 'bg-green-100 text-green-600'
                      : 'bg-red-100 text-red-600'
                  }`}
                >
                  {bill.type === 'income' ? '收入' : '支出'}
                </span>
              </div>
              {bill.note && (
                <p className="text-sm text-gray-500 mt-0.5 truncate max-w-xs">
                  {bill.note}
                </p>
              )}
              <p className="text-xs text-gray-400 mt-0.5">{bill.biz_date}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span
              className={`font-bold text-lg ${
                bill.type === 'income' ? 'text-green-600' : 'text-red-600'
              }`}
            >
              {bill.type === 'income' ? '+' : '-'}¥{bill.amount.toFixed(2)}
            </span>
            <div className="flex items-center gap-1">
              <button
                onClick={() => onEdit(bill)}
                className="p-2 text-gray-400 hover:text-blue-500 hover:bg-blue-50 rounded-full transition-colors"
              >
                <Edit2 size={18} />
              </button>
              <button
                onClick={() => onDelete(bill.id)}
                className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors"
              >
                <Trash2 size={18} />
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};