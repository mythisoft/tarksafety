import ActivityLog from '../models/ActivityLog.js';

export async function logActivity(req, res, next) {
  // Only log if we have an authenticated admin and it's not an auth endpoint
  if (!req.admin || req.path.includes('/auth/')) {
    return next();
  }

  // Store the original end function
  const originalEnd = res.end;
  
  // Override to capture response
  res.end = function(chunk, encoding) {
    res.end = originalEnd;
    
    // Log activity asynchronously (don't block response)
    if (req.method !== 'GET') {
      setImmediate(async () => {
        try {
          const action = getActionFromMethod(req.method);
          const entity = getEntityFromPath(req.path);
          
          await ActivityLog.create({
            admin: req.admin._id,
            action,
            entity,
            entityId: req.params.id,
            description: generateDescription(action, entity, req),
            details: {
              method: req.method,
              path: req.path,
              params: req.params,
              query: req.query
            },
            ipAddress: req.ip || req.connection.remoteAddress,
            userAgent: req.get('user-agent'),
            status: res.statusCode >= 400 ? 'failed' : 'success'
          });
        } catch (error) {
          console.error('Activity logging error:', error);
          // Don't break the request if logging fails
        }
      });
    }
    
    // Call original end
    return originalEnd.call(this, chunk, encoding);
  };
  
  next();
}

function getActionFromMethod(method) {
  const actions = {
    'POST': 'create',
    'PUT': 'update',
    'PATCH': 'update',
    'DELETE': 'delete'
  };
  return actions[method] || 'view';
}

function getEntityFromPath(path) {
  const entityMap = {
    '/products': 'product',
    '/categories': 'category',
    '/industries': 'industry',
    '/banners': 'banner',
    '/logos': 'logo',
    '/contact': 'contact',
    '/content': 'content',
    '/resources': 'resource',
    '/admins': 'admin',
    '/activity-logs': 'log'
  };
  
  for (const [key, value] of Object.entries(entityMap)) {
    if (path.includes(key)) return value;
  }
  
  return 'unknown';
}

function generateDescription(action, entity, req) {
  const actionDescriptions = {
    create: `Created new ${entity}`,
    update: `Updated ${entity}`,
    delete: `Deleted ${entity}`,
    view: `Viewed ${entity}`
  };
  
  let description = actionDescriptions[action] || `${action} ${entity}`;
  
  // Add specific details if available
  if (req.body?.name) {
    description += `: ${req.body.name}`;
  } else if (req.body?.title) {
    description += `: ${req.body.title}`;
  } else if (req.params?.id) {
    description += ` (ID: ${req.params.id})`;
  }
  
  return description;
}