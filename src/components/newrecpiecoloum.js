import React, { useState, useEffect } from 'react';
import { initialInventory } from '../data';

const NewRecipeColumn = ({ onAddRow, categoryName, existingIngredients = [], inventory = [] }) => {
  const [showModal, setShowModal] = useState(false);
  const [blocks, setBlocks] = useState([{
    id: 1,
    description: '',
    order: 1,
    selectedIngredients: [],
    isSelected: false
  }]);
  const [activeBlockId, setActiveBlockId] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');

  // Reset form when modal opens/closes
  useEffect(() => {
    if (!showModal) {
      setBlocks([{
        id: 1,
        description: '',
        order: 1,
        selectedIngredients: [],
        isSelected: false
      }]);
      setActiveBlockId(1);
      setSearchTerm('');
    }
  }, [showModal]);

  // Get current active block
  const activeBlock = blocks.find(block => block.id === activeBlockId) || blocks[0];

  const handleIngredientToggle = (ingredient, targetBlockId = null) => {
    const blockId = targetBlockId || activeBlockId;
    setBlocks(prev => prev.map(block => 
      block.id === blockId 
        ? {
            ...block,
            selectedIngredients: (() => {
              const exists = block.selectedIngredients.find(item => item.id === ingredient.id);
      if (exists) {
                return block.selectedIngredients.filter(item => item.id !== ingredient.id);
      } else {
                return [...block.selectedIngredients, { ...ingredient, qty: 0, baseQty: 0 }];
              }
            })()
          }
        : block
    ));
  };

  const handleQuantityChange = (ingredientId, newQty, targetBlockId = null) => {
    const blockId = targetBlockId || activeBlockId;
    setBlocks(prev => prev.map(block => 
      block.id === blockId 
        ? {
            ...block,
            selectedIngredients: block.selectedIngredients.map(item => 
        item.id === ingredientId 
          ? { 
              ...item, 
                    baseQty: newQty,
                    qty: ((parseFloat(newQty) || 0) * (parseFloat(block.order) || 1)).toString()
            }
          : item
      )
          }
        : block
    ));
  };

  // Add ingredient to specific block from preview table
  const handleAddIngredientToBlock = (ingredient, blockId) => {
    setBlocks(prev => prev.map(block => 
      block.id === blockId 
        ? {
            ...block,
            selectedIngredients: [...block.selectedIngredients, { ...ingredient, qty: 0, baseQty: 0 }]
          }
        : block
    ));
  };

  // Remove ingredient from specific block
  const handleRemoveIngredientFromBlock = (ingredientId, blockId) => {
    setBlocks(prev => prev.map(block => 
      block.id === blockId 
        ? {
            ...block,
            selectedIngredients: block.selectedIngredients.filter(ing => ing.id !== ingredientId)
          }
        : block
    ));
  };

  // Delete a block
  const handleDeleteBlock = (blockId) => {
    if (blocks.length <= 1) {
      window.alert('Cannot delete the last block. At least one block is required.');
      return;
    }
    
    setBlocks(prev => {
      const newBlocks = prev.filter(block => block.id !== blockId);
      // If we deleted the active block, set the first remaining block as active
      if (blockId === activeBlockId) {
        setActiveBlockId(newBlocks[0].id);
      }
      return newBlocks;
    });
  };

  // Handle Enter key navigation in block inputs
  const handleBlockInputEnter = (event, fieldType) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      const current = event.currentTarget;
      
      if (fieldType === 'description') {
        // Move to order quantity input in the same block
        const currentRow = current.closest('div[style*="display: flex"]');
        const orderInput = currentRow.querySelector('input[type="number"]');
        if (orderInput) {
          orderInput.focus();
          orderInput.select();
        }
      } else if (fieldType === 'order') {
        // Find all order inputs in the current container
        const container = current.closest('.modal-content') || document;
        const allOrderInputs = Array.from(container.querySelectorAll('input[type="number"]'));
        const currentIndex = allOrderInputs.indexOf(current);
        
        if (currentIndex !== -1 && currentIndex < allOrderInputs.length - 1) {
          // Move to next order input
          const nextInput = allOrderInputs[currentIndex + 1];
          if (nextInput && !nextInput.disabled) {
            nextInput.focus();
            nextInput.select();
          }
        } else {
          // If this is the last order input, move to the first description input of next block
          const currentBlock = current.closest('div[style*="display: flex"]');
          const nextBlock = currentBlock.parentElement.nextElementSibling;
          if (nextBlock) {
            const nextDescriptionInput = nextBlock.querySelector('input[type="text"]');
            if (nextDescriptionInput) {
              nextDescriptionInput.focus();
              nextDescriptionInput.select();
            }
          }
        }
      }
    }
  };

  const handleOrderChange = (value) => {
    const orderValue = parseFloat(value) || 0;
    setBlocks(prev => prev.map(block => 
      block.id === activeBlockId 
        ? {
            ...block,
            order: value,
            selectedIngredients: block.selectedIngredients.map(ing => ({
        ...ing,
        qty: (parseFloat(ing.baseQty || 0) * orderValue).toString()
      }))
          }
        : block
    ));
  };

  // Add new block
  const handleAddBlock = () => {
    const newBlockId = Math.max(...blocks.map(b => b.id)) + 1;
    setBlocks(prev => [...prev, {
      id: newBlockId,
      description: '',
      order: 1,
      selectedIngredients: [],
      isSelected: false
    }]);
  };

  // Toggle block selection
  const handleBlockSelection = (blockId) => {
    setBlocks(prev => prev.map(block => 
      block.id === blockId 
        ? { ...block, isSelected: !block.isSelected }
        : block
    ));
  };

  // Set active block
  const handleSetActiveBlock = (blockId) => {
    setActiveBlockId(blockId);
  };

  // Update block description
  const handleDescriptionChange = (value) => {
    setBlocks(prev => prev.map(block => 
      block.id === activeBlockId 
        ? { ...block, description: value }
        : block
    ));
  };

  // Apply same ingredients to selected blocks
  const handleSameIngredients = () => {
    const selectedBlocks = blocks.filter(block => block.isSelected);
    if (selectedBlocks.length < 2) return;

    const sourceBlock = activeBlock;
    setBlocks(prev => prev.map(block => 
      block.isSelected 
        ? { ...block, selectedIngredients: [...sourceBlock.selectedIngredients] }
        : block
    ));
  };

  // Apply same values to selected blocks
  const handleSameValues = () => {
    const selectedBlocks = blocks.filter(block => block.isSelected);
    if (selectedBlocks.length < 2) return;

    const sourceBlock = activeBlock;
    console.log('🔄 Same Values - Source block:', sourceBlock);
    console.log('🔄 Same Values - Selected blocks:', selectedBlocks.map(b => ({ id: b.id, description: b.description })));
    console.log('🔄 Same Values - Source ingredients:', sourceBlock.selectedIngredients);
    
    setBlocks(prev => prev.map(block => 
      block.isSelected 
        ? { 
            ...block, 
            description: sourceBlock.description,
            order: sourceBlock.order,
            selectedIngredients: sourceBlock.selectedIngredients.map(ing => ({
              ...ing,
              // Copy all properties from source ingredient, then recalculate qty based on source's order
              qty: (parseFloat(ing.baseQty || 0) * parseFloat(sourceBlock.order) || 1).toString()
            }))
          }
        : block
    ));
  };

  const handleSave = () => {
    // Validate all blocks
    for (const block of blocks) {
      if (!block.description.trim()) {
        window.alert(`Please enter a description for Block ${block.id}`);
      return;
    }
      if (block.selectedIngredients.length === 0) {
        window.alert(`Please select at least one ingredient for Block ${block.id}`);
      return;
      }
    }

    // Create rows for all blocks
    const newRows = blocks.map(block => ({
      id: Date.now() + block.id,
      description: block.description.trim(),
      order: parseFloat(block.order) || 1,
      ingredients: block.selectedIngredients.map(ing => ({
        ...ing,
        qty: ing.baseQty || "0",
        baseQty: ing.baseQty || "0"
      })),
      createdAt: new Date().toISOString()
    }));

    // Add all rows
    newRows.forEach(row => onAddRow(row, categoryName));
    setShowModal(false);
  };

  const calculateTotalQty = (block) => {
    return (parseFloat(block.order) || 1).toFixed(2);
  };

  const getScaledQuantity = (ingredient, block) => {
    const orderValue = parseFloat(block.order) || 0;
    const baseQty = parseFloat(ingredient.baseQty || 0);
    return (baseQty * orderValue).toFixed(2);
  };

  // Filter ingredients based on search term - use inventory prop if available, fallback to initialInventory
  const filteredIngredients = (inventory.length > 0 ? inventory : initialInventory).filter(ingredient =>
    ingredient.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Debug logging for inventory data
  useEffect(() => {
    if (searchTerm) {
      console.log('🔍 Search term:', searchTerm);
      console.log('🔍 Using inventory prop:', inventory.length > 0);
      console.log('🔍 Inventory prop length:', inventory.length);
      console.log('🔍 Filtered ingredients count:', filteredIngredients.length);
      console.log('🔍 First few filtered ingredients:', filteredIngredients.slice(0, 5).map(i => i.name));
    }
  }, [searchTerm, inventory, filteredIngredients]);

  return (
    <div className="new-recipe-column">
      {/* Add Recipe Block Button */}
      <button 
        onClick={() => setShowModal(true)}
        title="Add recipe row"
        style={{
          padding: '6px 10px',
          border: 'none',
          borderRadius: '4px',
          cursor: 'pointer',
          fontSize: '12px',
          transition: 'all 0.3s ease',
          display: 'flex',
          alignItems: 'center',
          gap: '4px',
          background: '#007bff',
          color: 'white'
        }}
        onMouseOver={(e) => {
          e.target.style.background = '#0056b3';
        }}
        onMouseOut={(e) => {
          e.target.style.background = '#007bff';
        }}
      >
        <i className="fas fa-plus"></i>
        Add Recipe Block
      </button>

      {/* Floating Modal */}
      {showModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0, 0, 0, 0.5)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 1000
        }}>
          <div style={{
            background: '#f8f9fa',
            border: '2px solid #007bff',
            borderRadius: '8px',
            padding: '20px',
            maxWidth: '800px',
            maxHeight: '90vh',
            overflow: 'auto',
            boxShadow: '0 2px 10px rgba(0, 123, 255, 0.1)'
          }}>
            {/* Modal Header */}
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '20px',
              paddingBottom: '15px',
              borderBottom: '1px solid #dee2e6'
            }}>
              <h4 style={{ margin: 0, color: '#007bff', fontSize: '18px', fontWeight: 'bold' }}>
                Add Recipe Row to "{categoryName}"
              </h4>
              <div style={{ display: 'flex', gap: '10px' }}>
                <button 
                  onClick={handleAddBlock}
                  style={{
                    padding: '8px 16px',
                    background: '#007bff',
                    color: 'white',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontSize: '14px',
                    transition: 'background-color 0.3s ease'
                  }}
                  onMouseOver={(e) => e.target.style.background = '#0056b3'}
                  onMouseOut={(e) => e.target.style.background = '#007bff'}
                >
                  <i className="fas fa-plus"></i> Add Block
                </button>
                <button 
                  onClick={handleSave}
                  style={{
                    padding: '8px 16px',
                    background: '#28a745',
                    color: 'white',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontSize: '14px',
                    transition: 'background-color 0.3s ease'
                  }}
                  onMouseOver={(e) => e.target.style.background = '#218838'}
                  onMouseOut={(e) => e.target.style.background = '#28a745'}
                >
                  <i className="fas fa-save"></i> Add Row
                </button>
                <button 
                  onClick={() => setShowModal(false)}
                  style={{
                    padding: '8px 16px',
                    background: '#6c757d',
                    color: 'white',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontSize: '14px',
                    transition: 'background-color 0.3s ease'
                  }}
                  onMouseOver={(e) => e.target.style.background = '#5a6268'}
                  onMouseOut={(e) => e.target.style.background = '#6c757d'}
                >
                  <i className="fas fa-times"></i> Cancel
                </button>
              </div>
            </div>

            {/* Shared Controls */}
            {blocks.length > 1 && (
              <div style={{ marginBottom: '20px', padding: '15px', background: '#f8f9fa', borderRadius: '6px', border: '1px solid #dee2e6' }}>
                <h6 style={{ margin: '0 0 10px 0', color: '#333', fontSize: '14px', fontWeight: '600' }}>
                  Shared Controls:
                </h6>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <button 
                    onClick={handleSameIngredients}
                    disabled={blocks.filter(b => b.isSelected).length < 2}
                    style={{
                      padding: '6px 12px',
                      background: blocks.filter(b => b.isSelected).length >= 2 ? '#17a2b8' : '#6c757d',
                      color: 'white',
                      border: 'none',
                      borderRadius: '4px',
                      cursor: blocks.filter(b => b.isSelected).length >= 2 ? 'pointer' : 'not-allowed',
                      fontSize: '12px',
                      transition: 'background-color 0.3s ease'
                    }}
                    onMouseOver={(e) => {
                      if (blocks.filter(b => b.isSelected).length >= 2) {
                        e.target.style.background = '#138496';
                      }
                    }}
                    onMouseOut={(e) => {
                      if (blocks.filter(b => b.isSelected).length >= 2) {
                        e.target.style.background = '#17a2b8';
                      }
                    }}
                  >
                    <i className="fas fa-copy"></i> Same Ingredients
                  </button>
                  <button 
                    onClick={handleSameValues}
                    disabled={blocks.filter(b => b.isSelected).length < 2}
                    style={{
                      padding: '6px 12px',
                      background: blocks.filter(b => b.isSelected).length >= 2 ? '#ffc107' : '#6c757d',
                      color: blocks.filter(b => b.isSelected).length >= 2 ? '#212529' : 'white',
                      border: 'none',
                      borderRadius: '4px',
                      cursor: blocks.filter(b => b.isSelected).length >= 2 ? 'pointer' : 'not-allowed',
                      fontSize: '12px',
                      transition: 'background-color 0.3s ease'
                    }}
                    onMouseOver={(e) => {
                      if (blocks.filter(b => b.isSelected).length >= 2) {
                        e.target.style.background = '#e0a800';
                      }
                    }}
                    onMouseOut={(e) => {
                      if (blocks.filter(b => b.isSelected).length >= 2) {
                        e.target.style.background = '#ffc107';
                      }
                    }}
                  >
                    <i className="fas fa-copy"></i> Same Values
                  </button>
                </div>
              </div>
            )}

            {/* Recipe Blocks */}
            {blocks.map((block, index) => (
              <div key={block.id} style={{ 
                marginBottom: '20px', 
                padding: '15px', 
                border: '2px solid #dee2e6', 
                borderRadius: '8px',
                background: block.id === activeBlockId ? '#f8f9fa' : 'white'
              }}>
                {/* Block Header */}
                <div style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  marginBottom: '15px',
                  paddingBottom: '10px',
                  borderBottom: '1px solid #dee2e6'
                }}>
                  <input
                    type="checkbox"
                    checked={block.isSelected}
                    onChange={() => handleBlockSelection(block.id)}
                    style={{ marginRight: '10px', transform: 'scale(1.2)' }}
                  />
                  <h6 style={{ 
                    margin: '0', 
                    color: block.id === activeBlockId ? '#007bff' : '#333', 
                    fontSize: '16px', 
                    fontWeight: '600',
                    cursor: 'pointer',
                    flex: 1
                  }}
                  onClick={() => handleSetActiveBlock(block.id)}
                  >
                    Recipe Block {index + 1}
                    {block.selectedIngredients.length > 0 && (
                      <span style={{ 
                        fontSize: '12px', 
                        color: '#28a745', 
                        marginLeft: '8px',
                        fontWeight: 'normal'
                      }}>
                        ({block.selectedIngredients.length} ingredients)
                      </span>
                    )}
                  </h6>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    {block.id === activeBlockId && (
                      <span style={{ 
                        fontSize: '12px', 
                        color: '#007bff', 
                        fontWeight: '500',
                        background: '#e3f2fd',
                        padding: '2px 8px',
                        borderRadius: '4px'
                      }}>
                        ACTIVE
                      </span>
                    )}
                    {blocks.length > 1 && (
                      <button
                        onClick={() => handleDeleteBlock(block.id)}
                        style={{
                          background: '#dc3545',
                          border: 'none',
                          borderRadius: '4px',
                          padding: '4px 8px',
                          fontSize: '12px',
                          color: 'white',
                          cursor: 'pointer',
                          transition: 'background-color 0.3s ease'
                        }}
                        title="Delete this block"
                        onMouseOver={(e) => e.target.style.background = '#c82333'}
                        onMouseOut={(e) => e.target.style.background = '#dc3545'}
                      >
                        <i className="fas fa-trash"></i> Delete
                      </button>
                    )}
                  </div>
                </div>

                {/* Block Content */}
                <div style={{ display: 'flex', gap: '15px', marginBottom: '15px' }}>
              <div style={{ flex: 1 }}>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: '600', color: '#333', fontSize: '14px' }}>
                  Recipe Description
                </label>
                <input
                  type="text"
                  placeholder="Enter recipe description"
                      value={block.description}
                      onChange={(e) => {
                        setBlocks(prev => prev.map(b => 
                          b.id === block.id 
                            ? { ...b, description: e.target.value }
                            : b
                        ));
                      }}
                      onKeyDown={(e) => handleBlockInputEnter(e, 'description')}
                      onFocus={(e) => e.target.select()}
                  style={{
                    width: '100%',
                    padding: '10px',
                    border: '1px solid #ced4da',
                    borderRadius: '6px',
                    fontSize: '14px',
                    transition: 'border-color 0.3s ease'
                  }}
                />
              </div>
              <div style={{ flex: 1 }}>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: '600', color: '#333', fontSize: '14px' }}>
                  Order Quantity
                </label>
                <input
                  type="number"
                  placeholder="Enter order quantity"
                      value={block.order}
                      onChange={(e) => {
                        const orderValue = parseFloat(e.target.value) || 0;
                        setBlocks(prev => prev.map(b => 
                          b.id === block.id 
                            ? {
                                ...b,
                                order: e.target.value,
                                selectedIngredients: b.selectedIngredients.map(ing => ({
                                  ...ing,
                                  qty: (parseFloat(ing.baseQty || 0) * orderValue).toString()
                                }))
                              }
                            : b
                        ));
                      }}
                      onKeyDown={(e) => handleBlockInputEnter(e, 'order')}
                      onFocus={(e) => e.target.select()}
                      className="order-qty-input"
                  min="0"
                  step="0.01"
                  style={{
                    width: '100%',
                    padding: '10px',
                    border: '1px solid #ced4da',
                    borderRadius: '6px',
                    fontSize: '14px',
                    transition: 'border-color 0.3s ease'
                  }}
                />
              </div>
            </div>
              </div>
            ))}

            {/* Ingredient Selection Section - Only show for active block */}
            {blocks.length > 0 && (
            <div style={{ marginTop: '20px' }}>
              <h5 style={{ margin: '0 0 15px 0', color: '#333', fontSize: '16px', fontWeight: '600' }}>
                  Select Ingredients for {activeBlock.description || `Block ${blocks.findIndex(b => b.id === activeBlockId) + 1}`}:
              </h5>
              <div style={{ marginBottom: '15px' }}>
                <input
                  type="text"
                  placeholder="Search ingredients..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '10px',
                    border: '1px solid #ced4da',
                    borderRadius: '6px',
                    fontSize: '14px',
                    background: 'white'
                  }}
                />
              </div>
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
                gap: '10px',
                maxHeight: '200px',
                overflowY: 'auto',
                padding: '10px',
                background: 'white',
                border: '1px solid #dee2e6',
                borderRadius: '6px'
              }}>
                {filteredIngredients.length > 0 ? (
                  filteredIngredients.map((item) => {
                      const isAlreadyAdded = activeBlock.selectedIngredients.some(ing => ing.id === item.id);
                    return (
                      <button
                        key={item.id}
                        onClick={() => handleIngredientToggle(item)}
                        title={`${item.name} (${item.unit}) - ${isAlreadyAdded ? 'Click to remove' : 'Click to add'}`}
                        style={{
                          position: 'relative',
                          padding: '12px',
                          border: `1px solid ${isAlreadyAdded ? '#28a745' : '#dee2e6'}`,
                          borderRadius: '6px',
                          background: isAlreadyAdded ? '#d4edda' : 'white',
                          cursor: 'pointer',
                          textAlign: 'left',
                          transition: 'all 0.3s ease',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '4px',
                          color: isAlreadyAdded ? '#155724' : 'inherit'
                        }}
                        onMouseOver={(e) => {
                          if (!isAlreadyAdded) {
                            e.target.style.borderColor = '#007bff';
                            e.target.style.boxShadow = '0 2px 4px rgba(0, 0, 0, 0.1)';
                          }
                        }}
                        onMouseOut={(e) => {
                          if (!isAlreadyAdded) {
                            e.target.style.borderColor = '#dee2e6';
                            e.target.style.boxShadow = 'none';
                          }
                        }}
                      >
                        <span style={{ fontWeight: '500', fontSize: '14px', lineHeight: '1.2' }}>
                          {item.name}
                        </span>
                        <span style={{ fontSize: '12px', color: '#6c757d' }}>
                          ({item.unit})
                        </span>
                        {isAlreadyAdded && (
                          <i className="fas fa-check" style={{
                            position: 'absolute',
                            top: '8px',
                            right: '8px',
                            color: '#28a745',
                            fontSize: '12px'
                          }}></i>
                        )}
                      </button>
                    );
                  })
                ) : (
                  <div style={{
                    gridColumn: '1 / -1',
                    textAlign: 'center',
                    padding: '20px',
                    color: '#666',
                    fontSize: '14px'
                  }}>
                    {searchTerm ? (
                      <>
                        <p>No ingredients found matching "{searchTerm}"</p>
                        <p style={{ fontSize: '12px', marginTop: '5px' }}>
                          Try searching for different terms or check if the ingredient exists in your inventory.
                        </p>
                        {inventory.length === 0 && (
                          <p style={{ fontSize: '12px', color: '#dc3545', marginTop: '5px' }}>
                            ⚠️ No inventory data available. Please refresh the page or check your connection.
                          </p>
                        )}
                      </>
                    ) : (
                      <p>Start typing to search for ingredients...</p>
                    )}
                  </div>
                )}
              </div>
            </div>
            )}

            {/* All Recipe Blocks Preview */}
            {blocks.length > 0 && (
              <div style={{ marginTop: '20px' }}>
                <h5 style={{ margin: '0 0 15px 0', color: '#333', fontSize: '16px', fontWeight: '600' }}>
                  Recipe Preview (All Blocks):
                </h5>
                <table style={{
                  width: '100%',
                  borderCollapse: 'collapse',
                  background: 'white',
                  borderRadius: '6px',
                  overflow: 'hidden',
                  boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
                  fontFamily: 'Arial, sans-serif'
                }}>
                  <thead>
                    <tr>
                      <th style={{
                        padding: '8px',
                        textAlign: 'center',
                        background: '#007bff',
                        color: 'white',
                        fontWeight: 'bold',
                        border: '1px solid #fff',
                        fontSize: '14px'
                      }}>Item</th>
                      <th style={{
                        padding: '8px',
                        textAlign: 'center',
                        background: '#007bff',
                        color: 'white',
                        fontWeight: 'bold',
                        border: '1px solid #fff',
                        fontSize: '14px'
                      }}>Order</th>
                      <th style={{
                        padding: '8px',
                        textAlign: 'center',
                        background: '#007bff',
                        color: 'white',
                        fontWeight: 'bold',
                        border: '1px solid #fff',
                        fontSize: '14px'
                      }}>Per</th>
                      <th style={{
                        padding: '8px',
                        textAlign: 'center',
                        background: '#007bff',
                        color: 'white',
                        fontWeight: 'bold',
                        border: '1px solid #fff',
                        fontSize: '14px'
                      }}>Total Qty</th>
                      {/* Get all unique ingredients from all blocks */}
                      {(() => {
                        const allIngredients = [];
                        blocks.forEach(block => {
                          if (block.selectedIngredients && block.selectedIngredients.length > 0) {
                            block.selectedIngredients.forEach(ing => {
                              if (!allIngredients.find(ai => ai.id === ing.id)) {
                                allIngredients.push(ing);
                              }
                            });
                          }
                        });
                        return allIngredients;
                      })().map((ingredient, index) => (
                        <th key={index} style={{
                          padding: '8px',
                          textAlign: 'center',
                          background: '#007bff',
                          color: 'white',
                          fontWeight: 'bold',
                          border: '1px solid #fff',
                          fontSize: '12px'
                        }}>
                          {ingredient.name.length > 10 ? ingredient.name.substring(0, 10) + '...' : ingredient.name}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {/* Render each block as a row */}
                    {blocks.map((block, blockIndex) => {
                      
                      const allIngredients = (() => {
                        const allIngs = [];
                        blocks.forEach(b => {
                          if (b.selectedIngredients && b.selectedIngredients.length > 0) {
                            b.selectedIngredients.forEach(ing => {
                              if (!allIngs.find(ai => ai.id === ing.id)) {
                                allIngs.push(ing);
                              }
                            });
                          }
                        });
                        return allIngs;
                      })();

                      return (
                        <tr key={block.id}>
                      <td style={{
                        padding: '8px',
                        textAlign: 'left',
                        border: '1px solid #ccc',
                            fontSize: '14px',
                            background: block.id === activeBlockId ? '#e3f2fd' : 'white'
                      }}>
                            {block.description || `Block ${blockIndex + 1}`}
                      </td>
                      <td style={{
                        padding: '8px',
                        textAlign: 'center',
                        border: '1px solid #ccc',
                            fontSize: '14px',
                            background: block.id === activeBlockId ? '#e3f2fd' : 'white'
                      }}>
                            {block.order}
                      </td>
                      <td style={{
                        padding: '8px',
                        textAlign: 'center',
                        border: '1px solid #ccc',
                            fontSize: '14px',
                            background: block.id === activeBlockId ? '#e3f2fd' : 'white'
                      }}>
                        1
                      </td>
                      <td style={{
                        padding: '8px',
                        textAlign: 'center',
                        border: '1px solid #ccc',
                            fontSize: '14px',
                            background: block.id === activeBlockId ? '#e3f2fd' : 'white'
                      }}>
                            {calculateTotalQty(block)}
                      </td>
                          {allIngredients.map((ingredient, index) => {
                            const blockIngredient = block.selectedIngredients.find(ing => ing.id === ingredient.id);
                            return (
                        <td key={index} style={{
                          padding: '8px',
                          textAlign: 'center',
                          border: '1px solid #ccc',
                                fontSize: '14px',
                                background: block.id === activeBlockId ? '#e3f2fd' : 'white'
                        }}>
                                {blockIngredient ? (
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <input
                            type="number"
                                      value={blockIngredient.baseQty || blockIngredient.qty || "0"}
                                      onChange={(e) => {
                                        // Update the specific block's ingredient
                                        setBlocks(prev => prev.map(b => 
                                          b.id === block.id 
                                            ? {
                                                ...b,
                                                selectedIngredients: b.selectedIngredients.map(ing => 
                                                  ing.id === ingredient.id 
                                                    ? { 
                                                        ...ing, 
                                                        baseQty: e.target.value,
                                                        qty: ((parseFloat(e.target.value) || 0) * (parseFloat(b.order) || 1)).toString()
                                                      }
                                                    : ing
                                                )
                                              }
                                            : b
                                        ));
                                      }}
                                      onKeyDown={(e) => {
                                        if (e.key === 'Enter') {
                                          e.preventDefault();
                                          const current = e.currentTarget;
                                          const currentRow = current.closest('tr');
                                          const currentCell = current.closest('td');
                                          const cellIndex = Array.from(currentRow.children).indexOf(currentCell);
                                          
                                          // Move to next ingredient input in the same row
                                          const nextCell = currentRow.children[cellIndex + 1];
                                          if (nextCell) {
                                            const nextInput = nextCell.querySelector('input[type="number"]');
                                            if (nextInput) {
                                              nextInput.focus();
                                              nextInput.select();
                                            }
                                          }
                                        }
                                      }}
                                      onFocus={(e) => e.target.select()}
                            placeholder="0"
                            min="0"
                            step="0.01"
                            style={{
                                        width: '50px',
                              textAlign: 'center',
                              border: '1px solid #ccc',
                              borderRadius: '4px',
                              padding: '4px',
                              fontSize: '12px'
                            }}
                          />
                                    <button
                                      onClick={() => handleRemoveIngredientFromBlock(ingredient.id, block.id)}
                                      style={{
                                        background: '#dc3545',
                                        border: 'none',
                                        borderRadius: '4px',
                                        padding: '2px 6px',
                                        fontSize: '10px',
                                        color: 'white',
                                        cursor: 'pointer',
                                        height: '20px',
                                        width: '20px',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center'
                                      }}
                                      title={`Remove ${ingredient.name} from this block`}
                                      onMouseOver={(e) => e.target.style.background = '#c82333'}
                                      onMouseOut={(e) => e.target.style.background = '#dc3545'}
                                    >
                                      ×
                                    </button>
                                  </div>
                                ) : (
                                  <span style={{ color: '#ccc', fontSize: '14px' }}>-</span>
                                )}
                        </td>
                            );
                          })}
                    </tr>
                      );
                    })}
                    
                    {/* Grand Totals Row */}
                    <tr style={{ background: '#f8f9fa', borderTop: '2px solid #007bff' }}>
                      <td style={{
                        padding: '8px',
                        textAlign: 'left',
                        border: '1px solid #ccc',
                        fontSize: '14px',
                        fontWeight: 'bold'
                      }}>
                        GRAND TOTALS
                      </td>
                      <td style={{
                        padding: '8px',
                        textAlign: 'center',
                        border: '1px solid #ccc',
                        fontSize: '14px',
                        fontWeight: 'bold'
                      }}>
                        {blocks.reduce((sum, block) => sum + (parseFloat(block.order) || 0), 0).toFixed(2)}
                      </td>
                      <td style={{
                        padding: '8px',
                        textAlign: 'center',
                        border: '1px solid #ccc',
                        fontSize: '14px',
                        fontWeight: 'bold'
                      }}>
                        {blocks.length}
                      </td>
                      <td style={{
                        padding: '8px',
                        textAlign: 'center',
                        border: '1px solid #ccc',
                        fontSize: '14px',
                        fontWeight: 'bold'
                      }}>
                        {blocks.reduce((sum, block) => sum + (parseFloat(block.order) || 0), 0).toFixed(2)}
                      </td>
                      {(() => {
                        const allIngredients = [];
                        blocks.forEach(block => {
                          if (block.selectedIngredients && block.selectedIngredients.length > 0) {
                            block.selectedIngredients.forEach(ing => {
                              if (!allIngredients.find(ai => ai.id === ing.id)) {
                                allIngredients.push(ing);
                              }
                            });
                          }
                        });
                        return allIngredients;
                      })().map((ingredient, index) => {
                        // Calculate total for this ingredient across all blocks
                        const total = blocks.reduce((sum, block) => {
                          if (block.selectedIngredients && block.selectedIngredients.length > 0) {
                            const blockIngredient = block.selectedIngredients.find(ing => ing.id === ingredient.id);
                            if (blockIngredient) {
                              return sum + (parseFloat(blockIngredient.baseQty || 0) * (parseFloat(block.order) || 1));
                            }
                          }
                          return sum;
                        }, 0);
                        
                        return (
                        <td key={index} style={{
                          padding: '8px',
                          textAlign: 'center',
                          border: '1px solid #ccc',
                          fontSize: '14px',
                          fontWeight: 'bold'
                        }}>
                            {total.toFixed(2)}
                        </td>
                        );
                      })}
                    </tr>
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default NewRecipeColumn;
