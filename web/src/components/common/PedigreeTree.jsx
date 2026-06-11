import React, { useEffect, useRef, useState } from 'react';
import './PedigreeTree.css';

const COLORS = {
  male: '#4F46E5',
  female: '#EC4899',
  unknown: '#9CA3AF',
  line: '#D1D5DB',
  highlight: '#10B981'
};

export default function PedigreeTree({ lineage, petName, onVerify }) {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const [selectedNode, setSelectedNode] = useState(null);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (!canvasRef.current || !lineage) return;
    drawTree();
  }, [lineage, zoom, pan]);

  const drawTree = () => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const container = containerRef.current;
    
    canvas.width = container.clientWidth;
    canvas.height = 600;
    
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    ctx.translate(pan.x + canvas.width / 2, pan.y + 60);
    ctx.scale(zoom, zoom);

    const nodeWidth = 140;
    const nodeHeight = 70;
    const hGap = 40;
    const vGap = 80;

    // Build tree nodes
    const drawNode = (pet, x, y, depth = 0, side = 'center') => {
      if (!pet || depth > 4) return;

      // Draw node
      const gender = pet.gender || 'unknown';
      ctx.fillStyle = '#fff';
      ctx.strokeStyle = COLORS[gender];
      ctx.lineWidth = 2;
      
      // Rounded rectangle
      const r = 10;
      ctx.beginPath();
      ctx.moveTo(x - nodeWidth/2 + r, y - nodeHeight/2);
      ctx.lineTo(x + nodeWidth/2 - r, y - nodeHeight/2);
      ctx.quadraticCurveTo(x + nodeWidth/2, y - nodeHeight/2, x + nodeWidth/2, y - nodeHeight/2 + r);
      ctx.lineTo(x + nodeWidth/2, y + nodeHeight/2 - r);
      ctx.quadraticCurveTo(x + nodeWidth/2, y + nodeHeight/2, x + nodeWidth/2 - r, y + nodeHeight/2);
      ctx.lineTo(x - nodeWidth/2 + r, y + nodeHeight/2);
      ctx.quadraticCurveTo(x - nodeWidth/2, y + nodeHeight/2, x - nodeWidth/2, y + nodeHeight/2 - r);
      ctx.lineTo(x - nodeWidth/2, y - nodeHeight/2 + r);
      ctx.quadraticCurveTo(x - nodeWidth/2, y - nodeHeight/2, x - nodeWidth/2 + r, y - nodeHeight/2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Gender indicator circle
      ctx.fillStyle = COLORS[gender];
      ctx.beginPath();
      ctx.arc(x - nodeWidth/2 + 14, y - nodeHeight/2 + 14, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 10px Inter';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(gender === 'male' ? 'M' : gender === 'female' ? 'F' : '?', x - nodeWidth/2 + 14, y - nodeHeight/2 + 14);

      // Pet name
      ctx.fillStyle = '#1F2937';
      ctx.font = 'bold 13px Inter';
      ctx.textAlign = 'center';
      ctx.fillText(pet.name || 'Unknown', x, y - 8);

      // Breed
      ctx.fillStyle = '#6B7280';
      ctx.font = '11px Inter';
      ctx.fillText(pet.breed || '', x, y + 8);

      // Generation label
      if (depth > 0) {
        ctx.fillStyle = '#9CA3AF';
        ctx.font = '9px Inter';
        const genLabels = ['', 'Parent', 'Grandparent', 'Great-Grand', 'GG-Grand'];
        ctx.fillText(genLabels[depth] || '', x, y + 24);
      }

      // Store node position for click detection
      pet._x = x;
      pet._y = y;
      pet._w = nodeWidth;
      pet._h = nodeHeight;

      // Draw connections to parents
      const nextWidth = nodeWidth + hGap;
      const parentY = y + nodeHeight/2 + vGap;
      
      if (pet.parents?.father || pet.parents?.mother) {
        // Vertical line down from node
        ctx.strokeStyle = COLORS.line;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(x, y + nodeHeight/2);
        ctx.lineTo(x, y + nodeHeight/2 + vGap/2);
        ctx.stroke();

        // Horizontal connector
        const fatherX = pet.parents?.father ? x - nextWidth/2 : x;
        const motherX = pet.parents?.mother ? x + nextWidth/2 : x;
        
        if (pet.parents?.father && pet.parents?.mother) {
          ctx.beginPath();
          ctx.moveTo(fatherX, parentY - nodeHeight/2);
          ctx.lineTo(motherX, parentY - nodeHeight/2);
          ctx.stroke();
        }

        // Draw father
        if (pet.parents?.father) {
          const fX = x - nextWidth/2;
          ctx.beginPath();
          ctx.moveTo(fX, parentY - nodeHeight/2);
          ctx.lineTo(fX, y + nodeHeight/2 + vGap/2);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(x, y + nodeHeight/2 + vGap/2);
          ctx.lineTo(fX, y + nodeHeight/2 + vGap/2);
          ctx.stroke();
          drawNode(pet.parents.father, fX, parentY, depth + 1, 'father');
        }

        // Draw mother
        if (pet.parents?.mother) {
          const mX = x + nextWidth/2;
          ctx.beginPath();
          ctx.moveTo(mX, parentY - nodeHeight/2);
          ctx.lineTo(mX, y + nodeHeight/2 + vGap/2);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(x, y + nodeHeight/2 + vGap/2);
          ctx.lineTo(mX, y + nodeHeight/2 + vGap/2);
          ctx.stroke();
          drawNode(pet.parents.mother, mX, parentY, depth + 1, 'mother');
        }
      }
    };

    // Root pet centered
    const rootPet = { ...lineage, name: petName || lineage?.name || 'Pet' };
    drawNode(rootPet, 0, 0);

    ctx.restore();
  };

  const handleCanvasClick = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const clickX = (e.clientX - rect.left - pan.x - canvas.width / 2) / zoom;
    const clickY = (e.clientY - rect.top - pan.y - 60) / zoom;

    const checkNode = (pet) => {
      if (!pet) return null;
      if (pet._x && clickX >= pet._x - pet._w/2 && clickX <= pet._x + pet._w/2 &&
          clickY >= pet._y - pet._h/2 && clickY <= pet._y + pet._h/2) {
        return pet;
      }
      const father = checkNode(pet.parents?.father);
      if (father) return father;
      const mother = checkNode(pet.parents?.mother);
      if (mother) return mother;
      return null;
    };

    const clicked = checkNode(lineage);
    setSelectedNode(clicked);
  };

  const handleWheel = (e) => {
    e.preventDefault();
    setZoom(z => Math.max(0.3, Math.min(2, z + (e.deltaY > 0 ? -0.1 : 0.1))));
  };

  const verifiedCount = lineage ? countVerified(lineage) : 0;
  const totalAncestors = lineage ? countTotal(lineage) : 0;

  return (
    <div className="pedigree-tree-container">
      <div className="pedigree-header">
        <div>
          <h3>Family Tree - {petName || lineage?.name || 'Pet'}</h3>
          <p className="text-sm text-secondary">{totalAncestors} ancestors recorded across {getMaxDepth(lineage)} generations</p>
        </div>
        <div className="pedigree-controls">
          <button className="btn btn-outline btn-sm" onClick={() => setZoom(z => Math.min(2, z + 0.2))}>+</button>
          <span className="zoom-level">{Math.round(zoom * 100)}%</span>
          <button className="btn btn-outline btn-sm" onClick={() => setZoom(z => Math.max(0.3, z - 0.2))}>-</button>
          <button className="btn btn-outline btn-sm" onClick={() => { setZoom(1); setPan({ x: 0, y: 0 }); }}>Reset</button>
          {onVerify && <button className="btn btn-primary btn-sm" onClick={onVerify}>Verify Lineage</button>}
        </div>
      </div>

      <div className="pedigree-stats">
        <div className="stat-item">
          <span className="stat-value">{verifiedCount}</span>
          <span className="stat-label">Verified</span>
        </div>
        <div className="stat-item">
          <span className="stat-value">{totalAncestors}</span>
          <span className="stat-label">Ancestors</span>
        </div>
        <div className="stat-item">
          <span className="stat-value">{getMaxDepth(lineage)}</span>
          <span className="stat-label">Generations</span>
        </div>
      </div>

      <div className="pedigree-canvas-wrapper" ref={containerRef}>
        <canvas
          ref={canvasRef}
          onClick={handleCanvasClick}
          onWheel={handleWheel}
          className="pedigree-canvas"
        />
        {!lineage && (
          <div className="pedigree-empty">
            <p>No lineage data available.</p>
            <p className="text-sm text-secondary">Link parents to this pet to build the family tree.</p>
          </div>
        )}
      </div>

      {selectedNode && (
        <div className="pedigree-node-detail card">
          <button className="close-btn" onClick={() => setSelectedNode(null)}>×</button>
          <h4>{selectedNode.name}</h4>
          <div className="node-info">
            <div><span>Breed:</span> <strong>{selectedNode.breed || 'Unknown'}</strong></div>
            <div><span>Gender:</span> <strong>{selectedNode.gender || 'Unknown'}</strong></div>
            <div><span>Color:</span> <strong>{selectedNode.color || 'Unknown'}</strong></div>
          </div>
        </div>
      )}

      <div className="pedigree-legend">
        <div className="legend-item"><span className="legend-dot" style={{ background: COLORS.male }} /> Male</div>
        <div className="legend-item"><span className="legend-dot" style={{ background: COLORS.female }} /> Female</div>
        <div className="legend-item"><span className="legend-dot" style={{ background: COLORS.highlight }} /> Verified</div>
      </div>
    </div>
  );
}

function countVerified(pet, depth = 0) {
  if (!pet || depth > 4) return 0;
  let count = pet.is_verified ? 1 : 0;
  count += countVerified(pet.parents?.father, depth + 1);
  count += countVerified(pet.parents?.mother, depth + 1);
  return count;
}

function countTotal(pet, depth = 0) {
  if (!pet || depth > 4) return 0;
  let count = 1;
  count += countTotal(pet.parents?.father, depth + 1);
  count += countTotal(pet.parents?.mother, depth + 1);
  return count;
}

function getMaxDepth(pet, depth = 0) {
  if (!pet || depth > 4) return depth;
  const fatherDepth = getMaxDepth(pet.parents?.father, depth + 1);
  const motherDepth = getMaxDepth(pet.parents?.mother, depth + 1);
  return Math.max(fatherDepth, motherDepth, depth);
}
