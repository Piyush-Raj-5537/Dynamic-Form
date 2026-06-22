import { createContext, useContext, useReducer, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { getFieldType } from '../utils/fieldTypes';

const FormContext = createContext(null);

const initialState = {
  title: 'Untitled Form',
  description: '',
  fields: [],
  selectedFieldId: null,
  headerColor: '#7c3aed',
  isPublished: false,
  isDirty: false,
};

function formReducer(state, action) {
  switch (action.type) {
    case 'SET_FORM':
      return {
        ...state,
        ...action.payload,
        selectedFieldId: null,
        isDirty: false,
      };

    case 'SET_TITLE':
      return { ...state, title: action.payload, isDirty: true };

    case 'SET_DESCRIPTION':
      return { ...state, description: action.payload, isDirty: true };

    case 'ADD_FIELD': {
      const fieldTypeDef = getFieldType(action.payload);
      if (!fieldTypeDef) return state;

      const newField = {
        id: uuidv4(),
        type: action.payload,
        ...fieldTypeDef.defaultConfig,
      };

      return {
        ...state,
        fields: [...state.fields, newField],
        selectedFieldId: newField.id,
        isDirty: true,
      };
    }

    case 'REMOVE_FIELD':
      return {
        ...state,
        fields: state.fields.filter((f) => f.id !== action.payload),
        selectedFieldId:
          state.selectedFieldId === action.payload
            ? null
            : state.selectedFieldId,
        isDirty: true,
      };

    case 'UPDATE_FIELD':
      return {
        ...state,
        fields: state.fields.map((f) =>
          f.id === action.payload.id ? { ...f, ...action.payload.updates } : f
        ),
        isDirty: true,
      };

    case 'DUPLICATE_FIELD': {
      const originalIdx = state.fields.findIndex((f) => f.id === action.payload);
      if (originalIdx === -1) return state;
      const original = state.fields[originalIdx];
      const duplicate = { ...original, id: uuidv4() };
      const newFields = [...state.fields];
      newFields.splice(originalIdx + 1, 0, duplicate);
      return {
        ...state,
        fields: newFields,
        selectedFieldId: duplicate.id,
        isDirty: true,
      };
    }

    case 'REORDER_FIELDS':
      return {
        ...state,
        fields: action.payload,
        isDirty: true,
      };

    case 'SET_SELECTED':
      return { ...state, selectedFieldId: action.payload };

    case 'SET_PUBLISHED':
      return { ...state, isPublished: action.payload, isDirty: true };

    case 'MARK_SAVED':
      return { ...state, isDirty: false };

    case 'RESET':
      return { ...initialState };

    default:
      return state;
  }
}

export function FormProvider({ children }) {
  const [state, dispatch] = useReducer(formReducer, initialState);

  const addField = useCallback((type) => dispatch({ type: 'ADD_FIELD', payload: type }), []);
  const removeField = useCallback((id) => dispatch({ type: 'REMOVE_FIELD', payload: id }), []);
  const updateField = useCallback((id, updates) => dispatch({ type: 'UPDATE_FIELD', payload: { id, updates } }), []);
  const duplicateField = useCallback((id) => dispatch({ type: 'DUPLICATE_FIELD', payload: id }), []);
  const reorderFields = useCallback((fields) => dispatch({ type: 'REORDER_FIELDS', payload: fields }), []);
  const selectField = useCallback((id) => dispatch({ type: 'SET_SELECTED', payload: id }), []);
  const setTitle = useCallback((title) => dispatch({ type: 'SET_TITLE', payload: title }), []);
  const setDescription = useCallback((desc) => dispatch({ type: 'SET_DESCRIPTION', payload: desc }), []);
  const setForm = useCallback((form) => dispatch({ type: 'SET_FORM', payload: form }), []);
  const setPublished = useCallback((v) => dispatch({ type: 'SET_PUBLISHED', payload: v }), []);
  const markSaved = useCallback(() => dispatch({ type: 'MARK_SAVED' }), []);
  const resetForm = useCallback(() => dispatch({ type: 'RESET' }), []);

  const value = {
    ...state,
    addField,
    removeField,
    updateField,
    duplicateField,
    reorderFields,
    selectField,
    setTitle,
    setDescription,
    setForm,
    setPublished,
    markSaved,
    resetForm,
  };

  return <FormContext.Provider value={value}>{children}</FormContext.Provider>;
}

export function useForm() {
  const context = useContext(FormContext);
  if (!context) {
    throw new Error('useForm must be used within a FormProvider');
  }
  return context;
}
