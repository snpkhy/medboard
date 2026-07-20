'use client';

import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import { TextField, Button, ListItemText, IconButton } from '@mui/material';
import React, { useState } from 'react';

import { InputRow, Item, Items, Title } from './styled';

interface DynamicListInputProps {
  title: string;
  placeholder: string;
  items: string[];
  onChange: (items: string[]) => void;
}

export function DynamicListInput({ title, placeholder, items, onChange }: DynamicListInputProps) {
  const [inputValue, setInputValue] = useState('');

  const handleAdd = () => {
    if (inputValue.trim()) {
      onChange([...items, inputValue.trim()]);
      setInputValue('');
    }
  };

  const handleRemove = (index: number) => {
    onChange(items.filter((_, i) => i !== index));
  };

  return (
    <>
      <Title variant="h6" fontWeight={750}>
        {title}
      </Title>
      <InputRow direction="row" spacing={2}>
        <TextField
          placeholder={placeholder}
          fullWidth
          variant="outlined"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAdd())}
        />
        <Button variant="outlined" onClick={handleAdd} startIcon={<AddIcon />}>
          Add
        </Button>
      </InputRow>
      <Items dense>
        {items.map((item, idx) => (
          <Item
            key={idx}
            secondaryAction={
              <IconButton edge="end" onClick={() => handleRemove(idx)}>
                <DeleteIcon color="error" />
              </IconButton>
            }
          >
            <ListItemText primary={item} />
          </Item>
        ))}
      </Items>
    </>
  );
}
